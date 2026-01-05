import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_socketio import SocketIO, emit
from datetime import datetime
import traceback

# Local modules
from sentiment_ml import predict as ml_predict, models_exist, ensure_model
from models import init_db, ChatRecord, get_session

app = Flask(__name__, static_folder='public', static_url_path='')
CORS(app)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev_secret')

# SocketIO with CORS allowed - use threading mode (no eventlet/gevent needed for dev)
socketio = SocketIO(app, cors_allowed_origins='*', async_mode='threading')

# Initialize DB
session = init_db()

# Ensure model/lexicon exists
MODEL_DIR = 'models'
ensure_model(MODEL_DIR)

# Serve frontend index.html at root
@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

# REST API: POST /predict
@app.route('/predict', methods=['POST'])
def predict_route():
    try:
        data = request.json
        if not data or 'review' not in data:
            return jsonify({'error': 'Missing `review` field in JSON body.'}), 400
        review = data['review']
        if not review or not isinstance(review, str) or len(review.strip()) == 0:
            return jsonify({'error': 'Review must be a non-empty string.'}), 400

        result = ml_predict(review)

        # Save record to DB
        emotion_field = ','.join(result['emotions']) if isinstance(result['emotions'], list) else str(result['emotions'])
        record = ChatRecord(
            user_message=review,
            sentiment_label=result['sentiment_label'],
            emotion=emotion_field,
            confidence=float(result['sentiment_confidence']),
            timestamp=datetime.utcnow()
        )
        session.add(record)
        session.commit()

        return jsonify({
            'review': review,
            'sentiment': result['sentiment_label'],
            'sentiment_confidence': result['sentiment_confidence'],
            'emotions': result['emotions'],
            'emotion_confidence': result['emotion_confidence'],
            'reply': None
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': 'Server error', 'detail': str(e)}), 500

# REST API: GET /history
@app.route('/history', methods=['GET'])
def history():
    try:
        # Return last 100 records
        records = session.query(ChatRecord).order_by(ChatRecord.timestamp.desc()).limit(100).all()
        out = []
        for r in records:
            out.append({
                'id': r.id,
                'user_message': r.user_message,
                'sentiment_label': r.sentiment_label,
                'emotion': r.emotion,
                'confidence': r.confidence,
                'timestamp': r.timestamp.isoformat()
            })
        return jsonify(out)
    except Exception as e:
        traceback.print_exc()
        return jsonify({'error': 'Server error', 'detail': str(e)}), 500

# Simple health endpoint
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'message': 'Flask Sentiment API running'})

# SocketIO events for real-time chat
@socketio.on('connect')
def on_connect():
    print('Client connected')
    emit('server_message', {'msg': 'Connected to sentiment server'})

@socketio.on('chat_message')
def handle_chat_message(data):
    try:
        review = data.get('review', '')
        if not review:
            emit('analysis_error', {'error': 'Empty review'})
            return

        result = ml_predict(review)

        # Save to DB
        emotion_field = ','.join(result['emotions']) if isinstance(result['emotions'], list) else str(result['emotions'])
        record = ChatRecord(
            user_message=review,
            sentiment_label=result['sentiment_label'],
            emotion=emotion_field,
            confidence=float(result['sentiment_confidence']),
            timestamp=datetime.utcnow()
        )
        session.add(record)
        session.commit()

        emit('analysis_result', {
            'review': review,
            'sentiment': result['sentiment_label'],
            'sentiment_confidence': result['sentiment_confidence'],
            'emotions': result['emotions'],
            'emotion_confidence': result['emotion_confidence']
        })
    except Exception as e:
        traceback.print_exc()
        emit('analysis_error', {'error': str(e)})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f'Starting Flask + SocketIO server on port {port}...')
    socketio.run(app, host='0.0.0.0', port=port, debug=False, use_reloader=False)
