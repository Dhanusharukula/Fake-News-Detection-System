import sys
import nltk
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
import numpy as np

print("Testing ML dependencies...")

# Test basic imports
try:
    from ml_model.model import FakeNewsDetector
    print("✓ FakeNewsDetector import successful")
except ImportError as e:
    print(f"✗ Import error: {e}")

# Test NLTK
try:
    from nltk.sentiment import SentimentIntensityAnalyzer
    sia = SentimentIntensityAnalyzer()
    sentiment = sia.polarity_scores("This is a test sentence.")
    print("✓ NLTK sentiment analysis working")
except Exception as e:
    print(f"✗ NLTK error: {e}")

# Test scikit-learn
try:
    vectorizer = TfidfVectorizer(max_features=100)
    texts = ["This is a sample text", "Another example sentence"]
    X = vectorizer.fit_transform(texts)
    print("✓ Scikit-learn working")
except Exception as e:
    print(f"✗ Scikit-learn error: {e}")

# Test pandas
try:
    df = pd.DataFrame({'text': ['sample1', 'sample2'], 'label': [0, 1]})
    print("✓ Pandas working")
except Exception as e:
    print(f"✗ Pandas error: {e}")

print("\nAll tests completed!")