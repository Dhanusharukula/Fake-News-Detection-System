import pandas as pd
import numpy as np
from model import FakeNewsDetector
import joblib
import os

# Enhanced sample training data
def create_sample_data():
    texts = [
        # Fake news examples
        "BREAKING: Amazing discovery that will change everything forever!",
        "SHOCKING: Government hiding truth about secret technology!",
        "They don't want you to know this secret that could save your life!",
        "UNBELIEVABLE: This one trick will make you rich overnight!",
        "URGENT: This food item is poisoning millions of people!",
        "ALERT: Major earthquake predicted for next week!",
        "SECRET: This pill burns fat while you sleep!",
        "WARNING: Your phone is spying on you right now!",
        "MIRACLE: Doctors hate this simple cancer cure!",
        "EXPOSED: The truth about vaccines they don't want you to know!",
        
        # Real news examples
        "Scientists confirm climate change is real and accelerating",
        "The weather will be partly cloudy with a chance of rain tomorrow",
        "According to official reports, the economy is showing steady growth",
        "Research shows that regular exercise improves mental health",
        "The new policy aims to improve healthcare access for all citizens",
        "Company announces new product launch scheduled for next month",
        "Study finds that reading regularly improves cognitive function",
        "Local community organizes charity event for homeless shelter",
        "Experts discuss the impact of technology on modern education",
        "Government releases new guidelines for public health safety"
    ]
    
    labels = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]  # 1 = fake, 0 = real
    
    return texts, labels

def main():
    print("Training Enhanced Fake News Detection Model...")
    print("=" * 50)
    
    # Create and train model
    detector = FakeNewsDetector()
    texts, labels = create_sample_data()
    
    print(f"Training with {len(texts)} examples ({sum(labels)} fake, {len(labels)-sum(labels)} real)")
    detector.train(texts, labels)
    
    # Save the model
    model_path = 'fake_news_model.pkl'
    detector.save_model(model_path)
    
    # Comprehensive testing
    test_cases = [
        # Clearly fake
        "SHOCKING SECRET that doctors don't want you to know!",
        "BREAKING: One simple trick to become millionaire in 24 hours!",
        "URGENT WARNING: This common food is killing you slowly!",
        
        # Clearly real
        "The weather forecast indicates sunny skies for the weekend",
        "Researchers publish new findings in scientific journal",
        "Local government announces new infrastructure project",
        
        # Borderline cases
        "Amazing new study reveals benefits of Mediterranean diet",
        "Important update about your health insurance coverage"
    ]
    
    print("\n" + "=" * 50)
    print("MODEL TEST RESULTS")
    print("=" * 50)
    
    predictions = detector.predict(test_cases)
    
    for i, (text, prob) in enumerate(zip(test_cases, predictions), 1):
        verdict = "FAKE NEWS" if prob > 0.5 else "REAL NEWS"
        confidence = prob if prob > 0.5 else 1 - prob
        color = "🔴" if prob > 0.5 else "🟢"
        
        print(f"\n{color} Test Case {i}:")
        print(f"Text: {text}")
        print(f"Fake Probability: {prob:.3f}")
        print(f"Verdict: {verdict}")
        print(f"Confidence: {confidence*100:.1f}%")
        print("-" * 40)
    
    # Model performance summary
    print("\n" + "=" * 50)
    print("MODEL PERFORMANCE SUMMARY")
    print("=" * 50)
    
    fake_probs = [p for p in predictions[:3]]  # First 3 are fake
    real_probs = [p for p in predictions[3:6]]  # Next 3 are real
    
    avg_fake_prob = np.mean(fake_probs)
    avg_real_prob = np.mean(real_probs)
    
    print(f"Average fake probability for fake news: {avg_fake_prob:.3f}")
    print(f"Average fake probability for real news: {avg_real_prob:.3f}")
    print(f"Model discrimination: {avg_fake_prob - avg_real_prob:.3f}")
    
    print("\n✅ Model training and testing completed successfully!")

if __name__ == "__main__":
    main()