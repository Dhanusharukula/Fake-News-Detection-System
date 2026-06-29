import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib
import re
import nltk
from nltk.sentiment import SentimentIntensityAnalyzer
import os

class FakeNewsDetector:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=5000, stop_words='english')
        self.classifier = RandomForestClassifier(n_estimators=100, random_state=42)
        self.sia = SentimentIntensityAnalyzer()
        self.is_trained = False
    
    def extract_features(self, texts):
        """Extract linguistic and content features"""
        features = []
        
        for text in texts:
            text_features = {}
            
            # Text statistics
            text_features['length'] = len(text)
            text_features['word_count'] = len(text.split())
            words = text.split()
            if len(words) > 0:
                text_features['avg_word_length'] = np.mean([len(word) for word in words])
            else:
                text_features['avg_word_length'] = 0
            
            # Sentiment analysis
            sentiment = self.sia.polarity_scores(text)
            text_features['sentiment_compound'] = sentiment['compound']
            text_features['sentiment_positive'] = sentiment['pos']
            text_features['sentiment_negative'] = sentiment['neg']
            text_features['sentiment_neutral'] = sentiment['neu']
            
            # Linguistic features
            text_features['exclamation_count'] = text.count('!')
            text_features['question_count'] = text.count('?')
            text_features['capital_ratio'] = self.capitalization_ratio(text)
            text_features['digit_ratio'] = self.digit_ratio(text)
            
            # Content features
            text_features['sensational_words'] = self.count_sensational_words(text)
            text_features['modal_verbs'] = self.count_modal_verbs(text)
            text_features['first_person_pronouns'] = self.count_first_person_pronouns(text)
            
            features.append(text_features)
        
        return pd.DataFrame(features)
    
    def capitalization_ratio(self, text):
        words = text.split()
        if len(words) == 0:
            return 0
        capitalized = sum(1 for word in words if len(word) > 0 and word[0].isupper())
        return capitalized / len(words)
    
    def digit_ratio(self, text):
        if len(text) == 0:
            return 0
        return sum(1 for char in text if char.isdigit()) / len(text)
    
    def count_sensational_words(self, text):
        sensational_words = [
            'shocking', 'amazing', 'unbelievable', 'secret', 'exposed',
            'breaking', 'urgent', 'alert', 'warning', 'danger', 'miracle',
            'revolutionary', 'mind-blowing', 'astounding', 'incredible'
        ]
        text_lower = text.lower()
        return sum(1 for word in sensational_words if word in text_lower)
    
    def count_modal_verbs(self, text):
        modal_verbs = ['must', 'should', 'could', 'would', 'might', 'may']
        text_lower = text.lower()
        words = text_lower.split()
        return sum(1 for verb in modal_verbs if verb in words)
    
    def count_first_person_pronouns(self, text):
        pronouns = ['i', 'me', 'my', 'mine', 'we', 'us', 'our', 'ours']
        text_lower = text.lower()
        words = text_lower.split()
        return sum(1 for pronoun in pronouns if pronoun in words)
    
    def preprocess_text(self, texts):
        """Basic text preprocessing"""
        processed_texts = []
        for text in texts:
            # Remove special characters and digits but keep basic punctuation
            text = re.sub(r'[^\w\s.!?]', '', text)
            # Convert to lowercase
            text = text.lower()
            # Remove extra whitespace
            text = ' '.join(text.split())
            processed_texts.append(text)
        return processed_texts
    
    def train(self, texts, labels):
        """Train the model"""
        print("Preprocessing texts...")
        processed_texts = self.preprocess_text(texts)
        
        print("Extracting TF-IDF features...")
        tfidf_features = self.vectorizer.fit_transform(processed_texts)
        
        print("Extracting linguistic features...")
        linguistic_features = self.extract_features(texts)
        
        print("Combining features...")
        combined_features = np.hstack([
            tfidf_features.toarray(),
            linguistic_features.values
        ])
        
        print("Training classifier...")
        self.classifier.fit(combined_features, labels)
        self.is_trained = True
        
        print("Model training completed!")
        return self
    
    def predict(self, texts):
        """Predict fake news probability"""
        if not self.is_trained:
            raise ValueError("Model must be trained before prediction")
        
        # Preprocess texts
        processed_texts = self.preprocess_text(texts)
        
        # TF-IDF features
        tfidf_features = self.vectorizer.transform(processed_texts)
        
        # Linguistic features
        linguistic_features = self.extract_features(texts)
        
        # Combine features
        combined_features = np.hstack([
            tfidf_features.toarray(),
            linguistic_features.values
        ])
        
        # Predict probabilities
        probabilities = self.classifier.predict_proba(combined_features)
        
        return probabilities[:, 1]  # Probability of being fake news
    
    def save_model(self, filepath):
        """Save trained model"""
        if not self.is_trained:
            raise ValueError("No trained model to save")
        
        # Create directory if it doesn't exist
        os.makedirs(os.path.dirname(filepath) if os.path.dirname(filepath) else '.', exist_ok=True)
        
        model_data = {
            'vectorizer': self.vectorizer,
            'classifier': self.classifier,
            'is_trained': self.is_trained
        }
        joblib.dump(model_data, filepath)
        print(f"Model saved to {filepath}")
    
    def load_model(self, filepath):
        """Load trained model"""
        model_data = joblib.load(filepath)
        self.vectorizer = model_data['vectorizer']
        self.classifier = model_data['classifier']
        self.is_trained = model_data['is_trained']
        print(f"Model loaded from {filepath}")
        return self

# Example usage and testing
if __name__ == "__main__":
    # Sample training data
    sample_texts = [
        "Breaking news: Scientists discover amazing new technology that will change everything!",
        "According to official reports, the economic growth has been steady this quarter.",
        "SHOCKING: Government hiding the truth about this secret discovery!",
        "The weather forecast predicts mild temperatures for the weekend.",
        "They don't want you to know this secret information that could save your life!",
        "Researchers have found new evidence supporting climate change theories.",
        "URGENT: This common household item is poisoning your family!",
        "The company announced its quarterly earnings yesterday.",
        "ALERT: Banks are collapsing and your money is not safe!",
        "Medical professionals recommend regular exercise for maintaining health."
    ]
    
    sample_labels = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0]  # 1 for fake, 0 for real
    
    # Train model
    print("Training fake news detector...")
    detector = FakeNewsDetector()
    detector.train(sample_texts, sample_labels)
    
    # Test predictions
    test_texts = [
        "This is unbelievable news that will shock everyone!",
        "The stock market showed moderate gains today.",
        "SECRET CURE that doctors don't want you to know about!",
        "According to recent studies, sleep is important for health."
    ]
    
    print("\nTesting predictions:")
    predictions = detector.predict(test_texts)
    
    for text, prob in zip(test_texts, predictions):
        verdict = "FAKE NEWS" if prob > 0.5 else "REAL NEWS"
        confidence = prob if prob > 0.5 else 1 - prob
        print(f"Text: {text}")
        print(f"Fake probability: {prob:.3f} -> {verdict} ({confidence*100:.1f}% confidence)")
        print("-" * 60)
    
    # Save the model
    detector.save_model('fake_news_model.pkl')
    
    # Test loading the model
    print("\nTesting model loading...")
    new_detector = FakeNewsDetector()
    new_detector.load_model('fake_news_model.pkl')
    
    # Test with loaded model
    new_test = ["INCREDIBLE discovery that will amaze everyone!"]
    new_pred = new_detector.predict(new_test)
    print(f"Loaded model prediction: {new_pred[0]:.3f}")