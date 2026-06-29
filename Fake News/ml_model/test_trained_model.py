from model import FakeNewsDetector
import numpy as np

def test_model():
    print("Testing Trained Fake News Detection Model")
    print("=" * 50)
    
    try:
        # Load the trained model
        detector = FakeNewsDetector()
        detector.load_model('fake_news_model.pkl')
        print("✅ Model loaded successfully!")
        
        # Test cases covering different scenarios
        test_cases = [
            # Sensational fake news
            ("BREAKING: This one secret will make you rich beyond your dreams!", "Fake"),
            # Normal real news
            ("The city council approved the new budget yesterday.", "Real"),
            # Clickbait style
            ("You won't believe what this celebrity did! SHOCKING!", "Fake"),
            # Factual reporting
            ("According to the latest census data, population growth has stabilized.", "Real"),
            # Urgency manipulation
            ("URGENT: Delete this app immediately! It's stealing your data!", "Fake"),
            # Balanced opinion
            ("Experts suggest that moderate coffee consumption may have health benefits.", "Real"),
            # Conspiracy theory
            ("They're hiding the truth about this ancient discovery!", "Fake"),
            # Scientific reporting
            ("New study reveals potential treatment for common cold.", "Real")
        ]
        
        print("\n🧪 Running Test Cases:")
        print("=" * 50)
        
        texts = [case[0] for case in test_cases]
        expected = [case[1] for case in test_cases]
        
        predictions = detector.predict(texts)
        
        correct_predictions = 0
        total_predictions = len(test_cases)
        
        for i, (text, expected_verdict, prob) in enumerate(zip(texts, expected, predictions), 1):
            predicted_verdict = "Fake" if prob > 0.5 else "Real"
            confidence = prob if prob > 0.5 else 1 - prob
            is_correct = (predicted_verdict == expected_verdict)
            
            if is_correct:
                correct_predictions += 1
                status = "✅ CORRECT"
            else:
                status = "❌ WRONG"
            
            print(f"\nTest {i}: {status}")
            print(f"Text: {text}")
            print(f"Expected: {expected_verdict}")
            print(f"Predicted: {predicted_verdict} (prob: {prob:.3f})")
            print(f"Confidence: {confidence*100:.1f}%")
            print("-" * 40)
        
        accuracy = (correct_predictions / total_predictions) * 100
        print(f"\n📊 Overall Accuracy: {accuracy:.1f}% ({correct_predictions}/{total_predictions})")
        
        # Feature analysis example
        print("\n🔍 Feature Analysis Example:")
        sample_text = "SHOCKING discovery that will change everything!"
        features = detector.extract_features([sample_text])
        print("Extracted features for sensational text:")
        for col in features.columns:
            print(f"  {col}: {features[col].iloc[0]:.3f}")
            
    except Exception as e:
        print(f"❌ Error testing model: {e}")
        print("Make sure the model is trained first by running train_simple_model.py")

if __name__ == "__main__":
    test_model()