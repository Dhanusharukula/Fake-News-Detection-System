# quick_test.py - Simple test without dependencies
def run_quick_tests():
    print("🚀 FAKE NEWS EXTENSION - QUICK TEST SUITE")
    print("=" * 60)
    
    print("\n📋 TEST INSTRUCTIONS:")
    print("Follow these steps to test your extension:")
    
    print("\n1. ✅ BASIC FUNCTIONALITY TEST")
    print("   • Go to chrome://extensions/")
    print("   • Verify 'Fake News Detector' is enabled")
    print("   • Click the extension icon in toolbar")
    print("   • Popup should open with two tabs")
    
    print("\n2. 🌐 PAGE ANALYSIS TEST") 
    print("   • Visit https://www.bbc.com/news")
    print("   • Open extension popup")
    print("   • Click 'Scan Page'")
    print("   • Should show scanning progress and results")
    
    print("\n3. 📝 TEXT ANALYSIS TEST")
    print("   • Switch to 'Text Analysis' tab in popup")
    print("   • Paste this FAKE news text:")
    print('     "BREAKING: One simple trick to become millionaire overnight! Doctors hate this!"')
    print("   • Click 'Analyze Text'")
    print("   • Should show RED 'FAKE NEWS' indicator")
    
    print("\n4. 🔄 REAL NEWS TEST")
    print("   • Clear the text box")
    print("   • Paste this REAL news text:")
    print('     "According to NASA, the Perseverance rover collected rock samples from Mars."')
    print("   • Click 'Analyze Text'") 
    print("   • Should show GREEN 'CREDIBLE CONTENT' indicator")
    
    print("\n5. 🎯 VISUAL INDICATORS TEST")
    print("   • Visit https://twitter.com or any social media")
    print("   • Scroll through feed")
    print("   • Look for colored indicators on posts")
    print("   • Click 'More Info' on any indicator")
    
    print("\n🎯 EXPECTED RESULTS:")
    print("✓ Extension loads without errors")
    print("✓ Page scanning works")
    print("✓ Text analysis identifies fake/real content")
    print("✓ Visual indicators appear on pages")
    print("✓ Popup interface is responsive")

if __name__ == "__main__":
    run_quick_tests()