# content_tester.py
def content_test_suite():
    print("🎯 CONTENT TESTING SUITE")
    print("=" * 50)
    
    test_samples = [
        {
            "type": "FAKE",
            "text": "BREAKING: One simple trick to become millionaire overnight! Doctors hate this secret method that banks don't want you to know!",
            "expected": "RED indicator (FAKE)"
        },
        {
            "type": "REAL", 
            "text": "According to the National Weather Service, temperatures will reach a high of 75°F tomorrow with partly cloudy skies throughout the day.",
            "expected": "GREEN indicator (REAL)"
        },
        {
            "type": "SUSPICIOUS",
            "text": "Amazing discovery! This common fruit has secret health benefits that researchers are just beginning to understand.",
            "expected": "YELLOW indicator (SUSPICIOUS)"
        }
    ]
    
    print("\n🧪 TEST SAMPLES READY:")
    for i, sample in enumerate(test_samples, 1):
        print(f"\n{i}. {sample['type']} NEWS SAMPLE:")
        print(f"   Text: {sample['text']}")
        print(f"   Expected: {sample['expected']}")
        print("   Instructions:")
        print("   1. Copy the text above")
        print("   2. Go to extension Text Analysis tab") 
        print("   3. Paste and click 'Analyze Text'")
        print("   4. Verify the result matches expected")
    
    print("\n📊 TEST RESULTS TRACKER:")
    print("Sample 1 (FAKE):    [ ] PASS  [ ] FAIL")
    print("Sample 2 (REAL):    [ ] PASS  [ ] FAIL") 
    print("Sample 3 (SUSPICIOUS): [ ] PASS  [ ] FAIL")

if __name__ == "__main__":
    content_test_suite()