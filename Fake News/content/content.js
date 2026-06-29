
// Message listener for popup communication
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    // Handle ping requests from popup
    if (request.action === "ping") {
        sendResponse({ ready: true, version: "1.0" });
        return true;
    }
    
    if (request.action === "analyzePage") {
        const indicators = document.querySelectorAll('.fake-news-indicator').length;
        sendResponse({ 
            success: true, 
            indicators: indicators,
            message: `Found ${indicators} potential fake news elements`
        });
        return true;
    }
    
    if (request.action === "scanNow") {
        // Re-initialize or trigger a new scan
        if (window.fakeNewsDetector) {
            window.fakeNewsDetector.analyzeEntirePage();
        } else {
            window.fakeNewsDetector = new RealTimeFakeNewsDetector();
        }
        sendResponse({ success: true, message: 'Manual scan initiated' });
        return true;
    }
    
    return true;
});

// Store detector instance globally for popup access
window.fakeNewsDetector = null;

// Initialize the detector
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            window.fakeNewsDetector = new RealTimeFakeNewsDetector();
        }, 1000);
    });
} else {
    setTimeout(() => {
        window.fakeNewsDetector = new RealTimeFakeNewsDetector();
    }, 1000);
}// Enhanced Real-time Fake News Detector
class RealTimeFakeNewsDetector {
    constructor() {
        this.isAnalyzing = false;
        this.analyzedElements = new Set();
        this.settings = {
            autoDetect: true,
            showIndicators: true,
            sensitivity: 7
        };
        this.observer = null;
        this.init();
    }

    async init() {
        console.log('🚀 Real-time Fake News Detector Activated');
        await this.loadSettings();
        this.startRealtimeDetection();
        this.injectGlobalStyles();
    }

    async loadSettings() {
        return new Promise((resolve) => {
            chrome.storage.sync.get({
                autoDetect: true,
                showIndicators: true,
                sensitivity: 7
            }, (items) => {
                this.settings = items;
                resolve();
            });
        });
    }

    injectGlobalStyles() {
        if (!document.getElementById('fake-news-detector-styles')) {
            const style = document.createElement('style');
            style.id = 'fake-news-detector-styles';
            style.textContent = `
                .fake-news-indicator {
                    border: 2px solid #e0e0e0;
                    border-radius: 8px;
                    margin: 10px 0;
                    padding: 12px;
                    background: white;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    max-width: 400px;
                    z-index: 10000;
                    position: relative;
                }

                .fake-news-indicator.fake {
                    border-left: 4px solid #ff4444;
                    background: #fff5f5;
                }

                .fake-news-indicator.real {
                    border-left: 4px solid #00c851;
                    background: #f8fff8;
                }

                .fake-news-indicator.suspicious {
                    border-left: 4px solid #ff9800;
                    background: #fff3e0;
                }

                .indicator-header {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 8px;
                }

                .indicator-header .icon {
                    font-size: 16px;
                }

                .indicator-header .verdict {
                    font-weight: bold;
                    font-size: 14px;
                }

                .fake-news-indicator.fake .verdict { color: #d32f2f; }
                .fake-news-indicator.real .verdict { color: #2e7d32; }
                .fake-news-indicator.suspicious .verdict { color: #ef6c00; }

                .indicator-header .confidence {
                    font-size: 12px;
                    color: #666;
                    margin-left: auto;
                }

                .indicator-preview {
                    font-size: 12px;
                    color: #555;
                    margin-bottom: 8px;
                    font-style: italic;
                    line-height: 1.3;
                }

                .indicator-actions {
                    display: flex;
                    gap: 8px;
                    justify-content: flex-end;
                }

                .info-btn, .dismiss-btn {
                    padding: 4px 8px;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 11px;
                }

                .info-btn {
                    background: #2196F3;
                    color: white;
                }

                .info-btn:hover { background: #1976D2; }
                .dismiss-btn {
                    background: #ccc;
                    color: #333;
                }
                .dismiss-btn:hover { background: #999; }

                /* Modal Styles */
                .fake-news-modal {
                    position: fixed;
                    top: 0; left: 0;
                    width: 100%; height: 100%;
                    z-index: 100000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .modal-overlay {
                    position: absolute;
                    top: 0; left: 0;
                    width: 100%; height: 100%;
                    background: rgba(0,0,0,0.5);
                }

                .modal-content {
                    background: white;
                    border-radius: 12px;
                    width: 90%;
                    max-width: 500px;
                    max-height: 80vh;
                    overflow-y: auto;
                    z-index: 100001;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                }

                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 20px;
                    border-bottom: 1px solid #e0e0e0;
                }

                .modal-header h3 { margin: 0; color: #333; }
                .close-btn {
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #666;
                }
                .close-btn:hover { color: #333; }

                .modal-body { padding: 20px; }
                .verdict-section {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 15px;
                    border-radius: 8px;
                    margin-bottom: 20px;
                }

                .verdict-section.fake { background: #ffebee; border: 1px solid #ffcdd2; }
                .verdict-section.real { background: #e8f5e8; border: 1px solid #c8e6c9; }
                .verdict-section.suspicious { background: #fff3e0; border: 1px solid #ffcc80; }

                .verdict-icon { font-size: 24px; }
                .verdict-text { font-size: 18px; font-weight: bold; }
                .verdict-section.fake .verdict-text { color: #d32f2f; }
                .verdict-section.real .verdict-text { color: #2e7d32; }
                .verdict-section.suspicious .verdict-text { color: #ef6c00; }

                .confidence-level { font-size: 14px; color: #666; }
                .analysis-factors h4, .text-preview h4, .suggestions h4 {
                    margin: 0 0 10px 0; color: #333; font-size: 16px;
                }

                .analysis-factors ul { margin: 0; padding-left: 20px; color: #555; }
                .analysis-factors li { margin-bottom: 5px; }
                .text-preview p {
                    background: #f5f5f5; padding: 10px; border-radius: 4px;
                    font-style: italic; margin: 0; color: #666;
                }
                .suggestions p {
                    background: #e3f2fd; padding: 10px; border-radius: 4px;
                    margin: 0; color: #1565c0;
                }

                /* Floating detection badge */
                .detection-badge {
                    position: fixed;
                    top: 10px;
                    right: 10px;
                    background: #2196F3;
                    color: white;
                    padding: 8px 12px;
                    border-radius: 20px;
                    font-size: 12px;
                    font-weight: bold;
                    z-index: 10000;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
                }
            `;
            document.head.appendChild(style);
        }
    }

    startRealtimeDetection() {
        this.showDetectionBadge();
        this.analyzeEntirePage();
        this.setupMutationObserver();
        this.setupScrollDetection();
    }

    showDetectionBadge() {
        const badge = document.createElement('div');
        badge.className = 'detection-badge';
        badge.textContent = '🔍 Fake News Detector Active';
        badge.style.cssText = `
            position: fixed; top: 10px; right: 10px; 
            background: #2196F3; color: white; padding: 8px 12px; 
            border-radius: 20px; font-size: 12px; font-weight: bold; 
            z-index: 10000; box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        `;
        document.body.appendChild(badge);

        setTimeout(() => badge.remove(), 3000);
    }

    setupMutationObserver() {
        this.observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) {
                        this.analyzeNewElement(node);
                    }
                });
            });
        });

        this.observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: false,
            characterData: false
        });
    }

    setupScrollDetection() {
        let lastScrollY = window.scrollY;
        let scrollTimer;

        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => {
                if (Math.abs(window.scrollY - lastScrollY) > 500) {
                    this.analyzeNewContentInViewport();
                    lastScrollY = window.scrollY;
                }
            }, 100);
        });
    }

    analyzeEntirePage() {
        console.log('🔍 Scanning entire page for fake news...');
        
        // Analyze main content areas
        this.analyzeMainContent();
        
        // Analyze news headlines
        this.analyzeHeadlines();
        
        // Analyze social media content
        this.analyzeSocialMedia();
        
        // Analyze any visible text content
        this.analyzeVisibleContent();
    }

    analyzeMainContent() {
        const contentSelectors = [
            'article', '[role="main"]', '.post-content', '.article-content',
            '.entry-content', '.story-content', '.news-content', '.post',
            '.main-content', '.content-main', '.content', '.body-content'
        ];

        contentSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (!this.analyzedElements.has(element) && this.isElementVisible(element)) {
                    this.analyzeElement(element);
                }
            });
        });
    }

    analyzeHeadlines() {
        const headlineSelectors = [
            'h1', 'h2', 'h3', '.headline', '.title', '.news-title',
            '.post-title', '.article-title', '[data-headline]',
            '.story-headline', '.headline-text'
        ];

        headlineSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (!this.analyzedElements.has(element) && this.isElementVisible(element)) {
                    this.analyzeElement(element);
                }
            });
        });
    }

    analyzeSocialMedia() {
        const socialSelectors = [
            '[data-testid="tweet"]', '[data-testid="post"]', '.userContent',
            '.fbUserContent', '.instagram-media', '.tweet', '.status-update',
            '.social-post', '[data-type="post"]', '.post-text'
        ];

        socialSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (!this.analyzedElements.has(element) && this.isElementVisible(element)) {
                    this.analyzeElement(element);
                }
            });
        });
    }

    analyzeVisibleContent() {
        // Analyze paragraphs and spans with substantial text
        const textElements = document.querySelectorAll('p, span, div');
        textElements.forEach(element => {
            const text = element.textContent?.trim();
            if (text && text.length > 50 && !this.analyzedElements.has(element) && this.isElementVisible(element)) {
                this.analyzeElement(element);
            }
        });
    }

    analyzeNewElement(element) {
        if (this.isNewsLikeElement(element) || this.isSocialMediaElement(element)) {
            setTimeout(() => {
                if (!this.analyzedElements.has(element) && this.isElementVisible(element)) {
                    this.analyzeElement(element);
                }
            }, 100);
        }
    }

    analyzeNewContentInViewport() {
        const elements = document.querySelectorAll('p, h1, h2, h3, article, .headline, .news-item');
        elements.forEach(element => {
            if (!this.analyzedElements.has(element) && this.isElementInViewport(element)) {
                this.analyzeElement(element);
            }
        });
    }

    analyzeElement(element) {
        const text = this.extractTextContent(element);
        if (!text || text.length < 20) return;

        const analysis = this.analyzeText(text);
        if (analysis.confidence > 0.6) {
            this.displayIndicator(element, analysis, text);
        }

        this.analyzedElements.add(element);
    }

    extractTextContent(element) {
        return element.textContent?.trim() || '';
    }

    analyzeText(text) {
        const features = this.extractAdvancedFeatures(text);
        let fakeScore = 0.5;

        // Fake indicators (weighted)
        if (features.sensationalWords > 0) fakeScore += 0.25;
        if (features.urgencyWords > 0) fakeScore += 0.20;
        if (features.clickbaitPhrases > 0) fakeScore += 0.30;
        if (features.exclamationCount > 1) fakeScore += 0.15;
        if (features.capitalizationRatio > 0.4) fakeScore += 0.10;
        if (features.hasConspiracyTerms) fakeScore += 0.25;

        // Real indicators
        if (features.formalWords > 1) fakeScore -= 0.20;
        if (features.hasCitations) fakeScore -= 0.25;
        if (features.balancedLanguage) fakeScore -= 0.15;
        if (features.hasDataReferences) fakeScore -= 0.20;

        // Adjust based on sensitivity
        const adjustedScore = 0.5 + ((fakeScore - 0.5) * (this.settings.sensitivity / 5));

        const probability = Math.max(0.05, Math.min(0.95, adjustedScore));
        const confidence = Math.abs(probability - 0.5) * 2;

        let verdict = 'real';
        if (probability > 0.7) verdict = 'fake';
        else if (probability > 0.6) verdict = 'suspicious';

        return {
            verdict,
            probability,
            confidence,
            features
        };
    }

    extractAdvancedFeatures(text) {
        const sensationalWords = [
            'shocking', 'amazing', 'unbelievable', 'secret', 'exposed',
            'breaking', 'urgent', 'alert', 'warning', 'miracle', 'revolutionary',
            'mind-blowing', 'astounding', 'incredible', 'epic', 'massive'
        ];
        
        const urgencyWords = [
            'now', 'immediately', 'urgent', 'breaking', 'alert', 'warning',
            'emergency', 'critical', 'instant', 'quick', 'last chance'
        ];
        
        const formalWords = [
            'according', 'research', 'study', 'report', 'data', 'analysis',
            'evidence', 'findings', 'concluded', 'published', 'scientists'
        ];
        
        const clickbaitPhrases = [
            'you won\'t believe', 'what happened next', 'this will shock you',
            'the truth about', 'they don\'t want you to know', 'this simple trick',
            'doctors hate this', 'one weird trick', 'what she did next'
        ];

        const conspiracyTerms = [
            'conspiracy', 'cover-up', 'they\'re hiding', 'government secret',
            'mainstream media', 'fake news', 'deep state', 'elite'
        ];

        const textLower = text.toLowerCase();
        const words = textLower.split(/\s+/);
        
        return {
            sensationalWords: words.filter(word => sensationalWords.includes(word)).length,
            urgencyWords: words.filter(word => urgencyWords.includes(word)).length,
            formalWords: words.filter(word => formalWords.includes(word)).length,
            clickbaitPhrases: clickbaitPhrases.filter(phrase => textLower.includes(phrase)).length,
            conspiracyTerms: conspiracyTerms.filter(term => textLower.includes(term)).length,
            exclamationCount: (text.match(/!/g) || []).length,
            questionCount: (text.match(/\?/g) || []).length,
            capitalizationRatio: words.filter(word => word.length > 0 && /^[A-Z]/.test(word)).length / Math.max(1, words.length),
            hasCitations: /\[[0-9]+\]|\([0-9]{4}\)|https?:\/\//.test(text),
            hasDataReferences: /\d+%|\d+ people|\d+ study|research shows/.test(textLower),
            balancedLanguage: /however|although|while|despite|according to|studies show/.test(textLower),
            hasConspiracyTerms: conspiracyTerms.some(term => textLower.includes(term)),
            textLength: text.length
        };
    }

    displayIndicator(element, analysis, fullText) {
        if (!this.settings.showIndicators) return;

        const indicator = this.createIndicator(analysis, fullText);
        
        // Try to insert near the element
        if (element.parentNode) {
            element.parentNode.insertBefore(indicator, element.nextSibling);
        }
    }

    createIndicator(analysis, fullText) {
        const indicator = document.createElement('div');
        indicator.className = `fake-news-indicator ${analysis.verdict}`;
        
        const confidencePercent = Math.round(analysis.confidence * 100);
        const probabilityPercent = Math.round(analysis.probability * 100);
        
        let icon, verdictText;
        switch (analysis.verdict) {
            case 'fake':
                icon = '⚠️';
                verdictText = 'POTENTIALLY FAKE';
                break;
            case 'suspicious':
                icon = '🔍';
                verdictText = 'SUSPICIOUS';
                break;
            default:
                icon = '✅';
                verdictText = 'CREDIBLE';
        }

        const preview = fullText.length > 100 ? fullText.substring(0, 100) + '...' : fullText;
        
        indicator.innerHTML = `
            <div class="indicator-header">
                <span class="icon">${icon}</span>
                <span class="verdict">${verdictText}</span>
                <span class="confidence">${confidencePercent}% confidence</span>
            </div>
            <div class="indicator-preview">"${preview}"</div>
            <div class="indicator-actions">
                <button class="info-btn">Details</button>
                <button class="dismiss-btn">×</button>
            </div>
        `;

        // Add event listeners
        indicator.querySelector('.info-btn').addEventListener('click', () => {
            this.showDetailedAnalysis(analysis, fullText);
        });

        indicator.querySelector('.dismiss-btn').addEventListener('click', () => {
            indicator.remove();
        });

        return indicator;
    }

    showDetailedAnalysis(analysis, text) {
        const modal = document.createElement('div');
        modal.className = 'fake-news-modal';
        
        const factors = this.generateAnalysisFactors(analysis.features);
        
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>🤖 AI Fake News Analysis</h3>
                    <button class="close-btn">×</button>
                </div>
                <div class="modal-body">
                    <div class="verdict-section ${analysis.verdict}">
                        <div class="verdict-icon">${this.getVerdictIcon(analysis.verdict)}</div>
                        <div class="verdict-info">
                            <div class="verdict-text">${this.getVerdictText(analysis.verdict)}</div>
                            <div class="confidence-level">${Math.round(analysis.confidence * 100)}% Confidence</div>
                            <div class="probability">Fake Probability: ${Math.round(analysis.probability * 100)}%</div>
                        </div>
                    </div>
                    
                    <div class="analysis-factors">
                        <h4>🔍 Detection Factors:</h4>
                        <ul>
                            ${factors.map(factor => `<li>${factor}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div class="text-preview">
                        <h4>📝 Analyzed Text:</h4>
                        <p>"${text.substring(0, 200)}${text.length > 200 ? '...' : ''}"</p>
                    </div>
                    
                    <div class="suggestions">
                        <h4>💡 Recommendations:</h4>
                        <p>${this.getSuggestions(analysis.verdict)}</p>
                    </div>
                </div>
            </div>
        `;

        modal.querySelector('.close-btn').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.querySelector('.modal-overlay').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        document.body.appendChild(modal);
    }

    getVerdictIcon(verdict) {
        switch (verdict) {
            case 'fake': return '⚠️';
            case 'suspicious': return '🔍';
            default: return '✅';
        }
    }

    getVerdictText(verdict) {
        switch (verdict) {
            case 'fake': return 'POTENTIALLY FAKE NEWS';
            case 'suspicious': return 'SUSPICIOUS CONTENT';
            default: return 'CREDIBLE CONTENT';
        }
    }

    generateAnalysisFactors(features) {
        const factors = [];

        if (features.sensationalWords > 0) {
            factors.push(`🎭 ${features.sensationalWords} sensational word(s) detected`);
        }
        
        if (features.urgencyWords > 0) {
            factors.push(`⏰ Urgent language used (${features.urgencyWords} instances)`);
        }
        
        if (features.clickbaitPhrases > 0) {
            factors.push(`🎣 Clickbait phrases detected`);
        }
        
        if (features.exclamationCount > 1) {
            factors.push(`❗ ${features.exclamationCount} exclamation marks`);
        }
        
        if (features.capitalizationRatio > 0.3) {
            factors.push(`🔠 High capitalization usage`);
        }
        
        if (features.hasConspiracyTerms) {
            factors.push(`🕵️ Conspiracy-related terms found`);
        }

        if (features.formalWords > 1) {
            factors.push(`📚 Formal, factual language used`);
        }
        
        if (features.hasCitations) {
            factors.push(`🔗 Contains references or citations`);
        }
        
        if (features.hasDataReferences) {
            factors.push(`📊 Data and research references present`);
        }

        if (factors.length === 0) {
            factors.push('📝 Neutral language patterns detected');
        }

        return factors;
    }

    getSuggestions(verdict) {
        switch (verdict) {
            case 'fake':
                return '⚠️ This content shows strong signs of misinformation. Verify with trusted sources before sharing. Check multiple reliable news outlets for confirmation.';
            case 'suspicious':
                return '🔍 This content has some questionable characteristics. Exercise caution and verify the information through reputable sources.';
            default:
                return '✅ This content appears credible based on language analysis. However, always verify important information through multiple sources.';
        }
    }

    getStats() {
        const indicators = document.querySelectorAll('.fake-news-indicator');
        const fakeCount = document.querySelectorAll('.fake-news-indicator.fake').length;
        
        return {
            indicators: indicators.length,
            fakeCount: fakeCount,
            analyzedElements: this.analyzedElements.size
        };
    }

    isElementVisible(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.width > 0 &&
            rect.height > 0 &&
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    isElementInViewport(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    isNewsLikeElement(element) {
        const newsSelectors = [
            '.news', '.article', '.headline', '.story', '.post',
            '.content', '.blog', '.update', '.feed', '.item'
        ];
        return newsSelectors.some(selector => 
            element.classList?.contains(selector.replace('.', '')) ||
            element.getAttribute('class')?.includes(selector.replace('.', '')) ||
            element.tagName.toLowerCase().includes('article') ||
            element.getAttribute('role') === 'article'
        );
    }

    isSocialMediaElement(element) {
        const socialSelectors = [
            'tweet', 'post', 'status', 'update', 'social',
            'facebook', 'twitter', 'instagram', 'linkedin'
        ];
        return socialSelectors.some(selector => 
            element.classList?.contains(selector) ||
            element.getAttribute('class')?.includes(selector) ||
            element.getAttribute('data-testid')?.includes(selector)
        );
    }
}

// Message listener for popup communication
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "ping") {
        sendResponse({ ready: true, version: "2.0" });
        return true;
    }
    
    if (request.action === "analyzePage") {
        const indicators = document.querySelectorAll('.fake-news-indicator').length;
        sendResponse({ 
            success: true, 
            indicators: indicators,
            message: `Found ${indicators} content elements`
        });
        return true;
    }
    
    if (request.action === "getStats") {
        if (window.fakeNewsDetector) {
            const stats = window.fakeNewsDetector.getStats();
            sendResponse({ success: true, ...stats });
        } else {
            sendResponse({ success: false, indicators: 0, fakeCount: 0 });
        }
        return true;
    }
    
    if (request.action === "scanNow") {
        if (window.fakeNewsDetector) {
            window.fakeNewsDetector.analyzeEntirePage();
            sendResponse({ success: true, message: 'Scan initiated' });
        } else {
            window.fakeNewsDetector = new RealTimeFakeNewsDetector();
            sendResponse({ success: true, message: 'Detector initialized and scanning' });
        }
        return true;
    }
    
    return true;
});