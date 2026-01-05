import re
import json
import ssl
import os

# Fix SSL certificate issue for NLTK downloads on macOS
try:
    _create_unverified_https_context = ssl._create_unverified_context
except AttributeError:
    pass
else:
    ssl._create_default_https_context = _create_unverified_https_context

import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.sentiment import SentimentIntensityAnalyzer

# Ensure NLTK resources are downloaded
def ensure_nltk_data():
    resources = [
        ('corpora', 'stopwords'),
        ('corpora', 'wordnet'),
        ('sentiment', 'vader_lexicon')
    ]
    for category, name in resources:
        try:
            nltk.data.find(f'{category}/{name}')
        except LookupError:
            nltk.download(name, quiet=True)

ensure_nltk_data()

STOPWORDS = set(stopwords.words('english'))
lemmatizer = WordNetLemmatizer()

# Basic preprocessing - use simple split to avoid punkt tokenizer issues
def preprocess_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', ' ', text)
    tokens = text.split()  # Simple whitespace split instead of nltk.word_tokenize
    tokens = [t for t in tokens if t not in STOPWORDS and len(t) > 1]
    tokens = [lemmatizer.lemmatize(t) for t in tokens]
    return ' '.join(tokens)

# Load or build a small emotion lexicon for demonstration
DEFAULT_LEXICON = {
    "joy": ["love","delight","happy","joy","wonderful","pleas","amazin","great","fantastic","awesome","delighted","pleased"],
    "anger": ["hate","angry","furious","annoy","disappoint","terrible","worst","rude","outrage"],
    "sadness": ["sad","unhappy","depress","upset","sorrow","disappoint","regret"],
    "fear": ["scared","afraid","fear","worri","nervous","unsafe"],
    "surprise": ["surpris","shocked","unexpected","astound"],
    "neutral": []
}

MODEL_DIR = 'models'
LEXICON_FILE = os.path.join(MODEL_DIR, 'emotion_lexicon.json')

sia = SentimentIntensityAnalyzer()

def save_lexicon(lexicon, model_dir=MODEL_DIR):
    os.makedirs(model_dir, exist_ok=True)
    with open(LEXICON_FILE, 'w', encoding='utf-8') as f:
        json.dump(lexicon, f, ensure_ascii=False, indent=2)

def load_lexicon(model_dir=MODEL_DIR):
    path = os.path.join(model_dir, 'emotion_lexicon.json')
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            return json.load(f)
    # fallback to default
    return DEFAULT_LEXICON

# Main predict function using VADER + lexicon-based emotion scoring
def predict(review_text: str, *args, **kwargs):
    cleaned = preprocess_text(review_text)
    # Sentiment via VADER
    scores = sia.polarity_scores(review_text)
    # sentiment choice based on compound
    compound = scores.get('compound', 0.0)
    if compound >= 0.05:
        sentiment = 'positive'
    elif compound <= -0.05:
        sentiment = 'negative'
    else:
        sentiment = 'neutral'
    sentiment_confidence = abs(compound)

    # Emotion detection via lexicon
    lexicon = load_lexicon()
    token_set = set(cleaned.split())
    emotion_scores = {}
    for emo, keywords in lexicon.items():
        count = 0
        for kw in keywords:
            # match if keyword stem is in any token
            for t in token_set:
                if kw in t:
                    count += 1
        emotion_scores[emo] = count

    # pick emotions with highest counts
    max_count = max(emotion_scores.values()) if emotion_scores else 0
    emotions = []
    if max_count > 0:
        for emo, cnt in emotion_scores.items():
            if cnt == max_count and emo != 'neutral':
                emotions.append(emo)
    else:
        emotions = ['neutral']

    # simple confidence for emotion: normalized count
    emotion_confidence = float(max_count) / (len(cleaned.split()) + 1)

    return {
        'sentiment_label': sentiment,
        'sentiment_confidence': float(sentiment_confidence),
        'emotions': emotions,
        'emotion_confidence': float(emotion_confidence)
    }

# Utility to check if "model" exists (lexicon file)
def models_exist(model_dir=MODEL_DIR):
    return os.path.exists(os.path.join(model_dir, 'emotion_lexicon.json'))

# Small helper to create default lexicon if needed
def ensure_model(model_dir=MODEL_DIR):
    if not models_exist(model_dir):
        save_lexicon(DEFAULT_LEXICON, model_dir)
        return True
    return False
