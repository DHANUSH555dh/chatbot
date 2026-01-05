"""
Small setup script to create the emotion lexicon file used by the Flask app.
This replaces heavy model training for the demo and uses VADER for sentiment.
"""
from sentiment_ml import save_lexicon, DEFAULT_LEXICON

if __name__ == '__main__':
    print('Saving default emotion lexicon to models/emotion_lexicon.json')
    save_lexicon(DEFAULT_LEXICON, model_dir='models')
    print('Done.')
