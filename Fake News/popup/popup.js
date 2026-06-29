document.addEventListener('DOMContentLoaded', function() {
    // Tab functionality
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.getAttribute('data-tab');
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(tc => tc.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });

    // Page Analysis Elements
    const analyzeBtn = document.getElementById('analyzeBtn');
    const optionsBtn = document.getElementById('optionsBtn');
    const siteIcon = document.getElementById('siteIcon');
    const siteName = document.getElementById('siteName');
    const siteStatus = document.getElementById('siteStatus');
    const indicatorsCount = document.getElementById('indicatorsCount');
    const fakeCount = document.getElementById('fakeCount');
    const pageResult = document.getElementById('pageResult');

    // Text Analysis Elements
    const textInput = document.getElementById('textInput');
    const charCount = document.getElementById('charCount');
    const analyzeTextBtn = document.getElementById('analyzeTextBtn');
    const clearTextBtn = document.getElementById('clearTextBtn');
    const textResult = document.getElementById('textResult');
    const exampleText = document.getElementById('exampleText');

    // Initialize
    initializePopup();

    // Character counter for text input
    textInput.addEventListener('input', function() {
        const count = this.value.length;
        charCount.textContent = count;
        
        if (count > 1800) {
            charCount.style.color = '#ff6b6b';
        } else if (count > 1500) {
            charCount.style.color = '#ffa726';
        } else {
            charCount.style.color = '#666';
        }
        
        analyzeTextBtn.disabled = count < 10;
    });

    // Example text loader
    exampleText.addEventListener('click', function() {
        const examples = [
            `BREAKING: Scientists discover amazing new technology that will change everything forever! This revolutionary breakthrough will make all current technology obsolete. You won't believe what happens next! SHOCKING results that will blow your mind!`,
            
            `According to a recent study published in the Journal of Medical Research, regular exercise has been shown to improve cardiovascular health and reduce the risk of chronic diseases. The research involved over 10,000 participants across multiple age groups and was conducted over a 5-year period.`,
            
            `URGENT WARNING: This common household item is secretly poisoning your family! Doctors are shocked by these findings. They don't want you to know this secret that could save your life! Click now to discover the truth!`,
            
            `The National Weather Service has issued a forecast for partly cloudy skies with a 30% chance of precipitation. Temperatures are expected to range between 65°F and 75°F throughout the weekend. Residents are advised to carry umbrellas as scattered showers are possible.`
        ];
        
        const randomExample = examples[Math.floor(Math.random() * examples.length)];
        textInput.value = randomExample;
        textInput.dispatchEvent(new Event('input'));
    });

    // Clear text button
    clearTextBtn.addEventListener('click', function() {
        textInput.value = '';
        textInput.dispatchEvent(new Event('input'));
        textResult.classList.remove('visible');
    });

    // Initialize popup
    async function initializePopup() {
        await updateCurrentSiteInfo();
        await loadPageStats();
    }

    // Update current site information
    async function updateCurrentSiteInfo() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (tab && tab.url && tab.url.startsWith('http')) {
                const url = new URL(tab.url);
                const domain = url.hostname;
                
                // Set site icon (first letter of domain)
                siteIcon.textContent = domain.charAt(0).toUpperCase();
                
                // Set site name (formatted domain)
                siteName.textContent = formatDomainName(domain);
                siteStatus.textContent = 'Ready to scan for fake news';
                siteStatus.style.color = '#4caf50';
                
                // Enable analyze button
                analyzeBtn.disabled = false;
            } else {
                siteIcon.textContent = '🌐';
                siteName.textContent = 'No website detected';
                siteStatus.textContent = 'Please navigate to a website';
                siteStatus.style.color = '#ffa726';
                analyzeBtn.disabled = true;
            }
        } catch (error) {
            console.error('Error updating site info:', error);
            siteIcon.textContent = '❌';
            siteName.textContent = 'Error';
            siteStatus.textContent = 'Unable to detect current site';
            siteStatus.style.color = '#ff6b6b';
            analyzeBtn.disabled = true;
        }
    }

    // Format domain name for display
    function formatDomainName(domain) {
        return domain.replace('www.', '').split('.')[0]
            .replace(/-/g, ' ')
            .replace(/\b\w/g, l => l.toUpperCase());
    }

    // Load page statistics
    async function loadPageStats() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (tab && tab.url && tab.url.startsWith('http')) {
                const response = await sendMessageToContentScript(tab.id, { action: "getStats" });
                
                if (response && response.success) {
                    indicatorsCount.textContent = response.indicators || '0';
                    fakeCount.textContent = response.fakeCount || '0';
                } else {
                    indicatorsCount.textContent = '0';
                    fakeCount.textContent = '0';
                }
            }
        } catch (error) {
            console.error('Error loading stats:', error);
            indicatorsCount.textContent = '0';
            fakeCount.textContent = '0';
        }
    }

    // Page analysis button
    analyzeBtn.addEventListener('click', async () => {
        await analyzeCurrentPage();
    });

    // Text analysis button
    analyzeTextBtn.addEventListener('click', async () => {
        await analyzeTextContent();
    });

    // Options button
    optionsBtn.addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
    });

    // Analyze current page
    async function analyzeCurrentPage() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab || !tab.url || !tab.url.startsWith('http')) {
                showPageResult('error', 'Please navigate to a website to scan for fake news.');
                return;
            }

            // Show scanning state
            analyzeBtn.disabled = true;
            analyzeBtn.innerHTML = '<span class="pulse">🔍</span> Scanning...';
            siteStatus.textContent = 'Scanning page for fake news...';
            siteStatus.style.color = '#667eea';

            // Show progress
            pageResult.classList.add('visible');
            pageResult.innerHTML = `
                <div class="scanning-animation">
                    <div class="scanning-dots">
                        <span></span>
                        <span></span>
                    </div>
                    <div style="font-size: 12px; color: #667eea;">Scanning page content...</div>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" id="pageProgress" style="width: 0%"></div>
                </div>
            `;

            // Animate progress
            const progressBar = document.getElementById('pageProgress');
            let progress = 0;
            const progressInterval = setInterval(() => {
                progress += 5;
                progressBar.style.width = progress + '%';
                if (progress >= 80) clearInterval(progressInterval);
            }, 100);

            // Ensure content script is loaded
            const scriptReady = await ensureContentScript(tab.id);
            
            if (!scriptReady) {
                clearInterval(progressInterval);
                showPageResult('error', 'Failed to initialize scanner. Please refresh the page and try again.');
                analyzeBtn.disabled = false;
                analyzeBtn.innerHTML = '<span>🔍</span> Scan Page';
                return;
            }

            // Start scan
            const response = await sendMessageToContentScript(tab.id, { action: "scanNow" });
            
            clearInterval(progressInterval);
            progressBar.style.width = '100%';

            // Wait for scan to complete and get results
            setTimeout(async () => {
                try {
                    const stats = await sendMessageToContentScript(tab.id, { action: "getStats" });
                    
                    // Update statistics
                    if (stats && stats.success) {
                        indicatorsCount.textContent = stats.indicators || '0';
                        fakeCount.textContent = stats.fakeCount || '0';
                        
                        // Show results
                        if (stats.indicators > 0) {
                            showPageResult('success', 
                                `Scan complete! Found ${stats.indicators} content elements with ${stats.fakeCount} potential fake news items.`,
                                stats
                            );
                        } else {
                            showPageResult('success', 
                                'Scan complete! No fake news detected on this page. The content appears credible.',
                                stats
                            );
                        }
                    } else {
                        showPageResult('success', 'Real-time detection activated! The extension will automatically flag suspicious content as you browse.');
                    }
                    
                    siteStatus.textContent = 'Scan complete - Monitoring active';
                    siteStatus.style.color = '#4caf50';
                    
                } catch (error) {
                    showPageResult('success', 'Real-time detection activated! The extension will automatically analyze content as you browse.');
                }
                
                analyzeBtn.disabled = false;
                analyzeBtn.innerHTML = '<span>🔍</span> Scan Page';
                
            }, 1500);

        } catch (error) {
            console.error('Page analysis error:', error);
            showPageResult('error', 'Scan failed: ' + error.message);
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<span>🔍</span> Scan Page';
            siteStatus.textContent = 'Scan failed - Please try again';
            siteStatus.style.color = '#ff6b6b';
        }
    }

    // Analyze text content
    async function analyzeTextContent() {
        const text = textInput.value.trim();
        if (text.length < 10) {
            showTextResult('error', 'Please enter at least 10 characters of text to analyze.');
            return;
        }

        analyzeTextBtn.disabled = true;
        analyzeTextBtn.innerHTML = '<span class="pulse">🔍</span> Analyzing...';

        // Show progress
        textResult.classList.add('visible');
        textResult.innerHTML = `
            <div class="scanning-animation">
                <div class="scanning-dots">
                    <span></span>
                    <span></span>
                </div>
                <div style="font-size: 12px; color: #667eea;">Analyzing text content...</div>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" id="textProgress" style="width: 0%"></div>
            </div>
        `;

        // Animate progress
        const progressBar = document.getElementById('textProgress');
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += 5;
            progressBar.style.width = progress + '%';
            if (progress >= 90) clearInterval(progressInterval);
        }, 100);

        // Analyze text
        setTimeout(() => {
            clearInterval(progressInterval);
            progressBar.style.width = '100%';
            
            const analysis = analyzeTextContentAdvanced(text);
            displayTextAnalysisResult(analysis, text);
            
            analyzeTextBtn.disabled = false;
            analyzeTextBtn.innerHTML = '<span>🔍</span> Analyze Text';
        }, 2000);
    }

    // Show page result
    function showPageResult(type, message, stats = null) {
        let icon, title, color;
        
        switch (type) {
            case 'success':
                icon = '✅';
                title = 'Scan Complete';
                color = '#4caf50';
                break;
            case 'error':
                icon = '❌';
                title = 'Scan Failed';
                color = '#ff6b6b';
                break;
            default:
                icon = 'ℹ️';
                title = 'Information';
                color = '#667eea';
        }

        let statsHTML = '';
        if (stats && stats.indicators > 0) {
            statsHTML = `
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">${stats.indicators}</div>
                        <div class="stat-label">Elements Found</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${stats.fakeCount}</div>
                        <div class="stat-label">Potential Fake</div>
                    </div>
                </div>
            `;
        }

        pageResult.innerHTML = `
            <div class="verdict-section">
                <div class="verdict-icon">${icon}</div>
                <div class="verdict-title" style="color: ${color}">${title}</div>
                <div class="verdict-subtitle">${message}</div>
            </div>
            ${statsHTML}
            <div class="suggestions">
                <div class="suggestions-title">💡 Tips</div>
                <div class="suggestions-text">
                    ${type === 'success' ? 
                        'The extension will continue monitoring for new content. Look for colored indicators on the page.' : 
                        'Make sure you are on a news website or social media platform for best results.'
                    }
                </div>
            </div>
        `;
    }

    // Advanced text analysis
    function analyzeTextContentAdvanced(text) {
        const features = extractTextFeaturesAdvanced(text);
        
        // Calculate fake probability with more sophisticated algorithm
        let fakeScore = 0.5;

        // Strong fake indicators
        if (features.sensationalWords > 0) fakeScore += (features.sensationalWords * 0.08);
        if (features.urgencyWords > 0) fakeScore += (features.urgencyWords * 0.06);
        if (features.clickbaitPhrases > 0) fakeScore += 0.25;
        if (features.exclamationCount > 1) fakeScore += (Math.min(features.exclamationCount, 5) * 0.04);
        if (features.capitalizationRatio > 0.4) fakeScore += 0.12;
        if (features.hasConspiracyTerms) fakeScore += 0.20;
        if (features.missingSources) fakeScore += 0.15;

        // Strong real indicators
        if (features.formalWords > 1) fakeScore -= (Math.min(features.formalWords, 5) * 0.05);
        if (features.hasCitations) fakeScore -= 0.25;
        if (features.balancedLanguage) fakeScore -= 0.18;
        if (features.hasDataReferences) fakeScore -= 0.22;
        if (features.quotesExperts) fakeScore -= 0.15;
        if (features.providesContext) fakeScore -= 0.12;

        const probability = Math.max(0.05, Math.min(0.95, fakeScore));
        const confidence = Math.abs(probability - 0.5) * 2;

        let verdict = 'real';
        if (probability > 0.7) verdict = 'fake';
        else if (probability > 0.6) verdict = 'suspicious';
        else if (probability < 0.3) verdict = 'real';

        return {
            verdict,
            probability,
            confidence,
            features,
            text: text.substring(0, 200) + (text.length > 200 ? '...' : '')
        };
    }

    function extractTextFeaturesAdvanced(text) {
        const sensationalWords = [
            'shocking', 'amazing', 'unbelievable', 'secret', 'exposed', 'uncovered',
            'breaking', 'urgent', 'alert', 'warning', 'miracle', 'revolutionary',
            'mind-blowing', 'astounding', 'incredible', 'epic', 'massive', 'huge',
            'explosive', 'bombshell', 'sensational', 'stunning'
        ];
        
        const urgencyWords = [
            'now', 'immediately', 'urgent', 'breaking', 'alert', 'warning',
            'emergency', 'critical', 'instant', 'quick', 'last chance', 'hurry',
            'act now', 'don\'t wait', 'limited time'
        ];
        
        const formalWords = [
            'according', 'research', 'study', 'report', 'data', 'analysis',
            'evidence', 'findings', 'concluded', 'published', 'scientists',
            'experts', 'research', 'study', 'data', 'analysis', 'findings'
        ];
        
        const clickbaitPhrases = [
            'you won\'t believe', 'what happened next', 'this will shock you',
            'the truth about', 'they don\'t want you to know', 'this simple trick',
            'doctors hate this', 'one weird trick', 'what she did next',
            'the secret they\'re hiding', 'you\'ll be amazed'
        ];

        const conspiracyTerms = [
            'conspiracy', 'cover-up', 'they\'re hiding', 'government secret',
            'mainstream media', 'fake news', 'deep state', 'elite', 'shadow government',
            'suppressed', 'censored', 'hidden truth'
        ];

        const textLower = text.toLowerCase();
        const words = textLower.split(/\s+/);
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        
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
            hasDataReferences: /\d+%|\d+ people|\d+ study|research shows|according to data/.test(textLower),
            balancedLanguage: /however|although|while|despite|according to|studies show|on the other hand/.test(textLower),
            hasConspiracyTerms: conspiracyTerms.some(term => textLower.includes(term)),
            missingSources: !/according to|research shows|study found|report by|experts say/.test(textLower) && text.length > 100,
            quotesExperts: /expert said|researcher noted|scientist explained|according to dr\./.test(textLower),
            providesContext: /context|background|previously|historically/.test(textLower),
            textLength: text.length,
            sentenceCount: sentences.length,
            avgSentenceLength: sentences.reduce((acc, s) => acc + s.split(' ').length, 0) / Math.max(1, sentences.length)
        };
    }

    function displayTextAnalysisResult(analysis, originalText) {
        const confidencePercent = Math.round(analysis.confidence * 100);
        const probabilityPercent = Math.round(analysis.probability * 100);
        
        let verdictText, verdictClass, meterClass, icon, description, color;
        
        switch (analysis.verdict) {
            case 'fake':
                verdictText = '🚨 POTENTIALLY FAKE NEWS';
                verdictClass = 'verdict-fake';
                meterClass = 'meter-fake';
                icon = '⚠️';
                description = 'This text shows strong signs of misinformation';
                color = '#ff6b6b';
                break;
            case 'suspicious':
                verdictText = '🔍 SUSPICIOUS CONTENT';
                verdictClass = 'verdict-suspicious';
                meterClass = 'meter-suspicious';
                icon = '🔍';
                description = 'This content has questionable characteristics';
                color = '#ffa726';
                break;
            default:
                verdictText = '✅ CREDIBLE CONTENT';
                verdictClass = 'verdict-real';
                meterClass = 'meter-real';
                icon = '✅';
                description = 'This content appears credible';
                color = '#4caf50';
        }

        const factors = generateAnalysisFactors(analysis.features);
        const suggestions = getTextSuggestions(analysis.verdict);

        // Create factors grid (limit to 6 factors for better display)
        const displayFactors = factors.slice(0, 6);
        const factorsHTML = displayFactors.map(factor => 
            `<div class="factor-item">${factor}</div>`
        ).join('');

        textResult.innerHTML = `
            <div class="verdict-section">
                <div class="verdict-icon">${icon}</div>
                <div class="verdict-title" style="color: ${color}">${verdictText}</div>
                <div class="verdict-subtitle">${description}</div>
            </div>
            
            <div class="confidence-meter">
                <div class="meter-fill ${meterClass}" style="width: ${confidencePercent}%"></div>
            </div>
            <div class="confidence-info">
                <span>Confidence: ${confidencePercent}%</span>
                <span>Fake Probability: ${probabilityPercent}%</span>
            </div>
            
            <div style="margin-bottom: 12px; font-size: 11px; color: #666;">
                <strong>Analysis Factors:</strong>
            </div>
            <div class="factors-grid">
                ${factorsHTML}
            </div>
            
            <div class="suggestions">
                <div class="suggestions-title">💡 Recommendations</div>
                <div class="suggestions-text">${suggestions}</div>
            </div>
        `;
    }

    function generateAnalysisFactors(features) {
        const factors = [];

        if (features.sensationalWords > 0) {
            factors.push(`🎭 ${features.sensationalWords} sensational words`);
        }
        
        if (features.urgencyWords > 0) {
            factors.push(`⏰ ${features.urgencyWords} urgency words`);
        }
        
        if (features.clickbaitPhrases > 0) {
            factors.push(`🎣 Clickbait phrases`);
        }
        
        if (features.exclamationCount > 1) {
            factors.push(`❗ ${features.exclamationCount} exclamations`);
        }
        
        if (features.capitalizationRatio > 0.3) {
            factors.push(`🔠 High capitalization`);
        }
        
        if (features.hasConspiracyTerms) {
            factors.push(`🕵️ Conspiracy terms`);
        }

        if (features.formalWords > 1) {
            factors.push(`📚 ${features.formalWords} formal words`);
        }
        
        if (features.hasCitations) {
            factors.push(`🔗 Citations found`);
        }
        
        if (features.hasDataReferences) {
            factors.push(`📊 Data references`);
        }

        if (features.balancedLanguage) {
            factors.push(`⚖️ Balanced perspective`);
        }

        if (features.quotesExperts) {
            factors.push(`👨‍🔬 Expert quotes`);
        }

        if (features.missingSources && features.textLength > 100) {
            factors.push(`❌ Missing sources`);
        }

        if (factors.length === 0) {
            factors.push('📝 Neutral language');
            factors.push('🔍 No clear patterns');
        }

        return factors;
    }

    function getTextSuggestions(verdict) {
        switch (verdict) {
            case 'fake':
                return 'Verify with trusted news sources before sharing. Check multiple reliable outlets and look for original sources. Be skeptical of extraordinary claims.';
            case 'suspicious':
                return 'Exercise caution. Verify through reputable sources. Look for supporting evidence and be wary of emotional manipulation.';
            default:
                return 'This content appears credible. However, always verify important information through multiple sources and check for recent updates.';
        }
    }

    function showTextResult(type, message) {
        let icon, title, color;
        
        switch (type) {
            case 'error':
                icon = '❌';
                title = 'Analysis Failed';
                color = '#ff6b6b';
                break;
            case 'success':
            default:
                icon = 'ℹ️';
                title = 'Information';
                color = '#667eea';
        }

        textResult.innerHTML = `
            <div class="verdict-section">
                <div class="verdict-icon">${icon}</div>
                <div class="verdict-title" style="color: ${color}">${title}</div>
                <div class="verdict-subtitle">${message}</div>
            </div>
        `;
    }

    // Utility functions
    async function ensureContentScript(tabId) {
        try {
            await chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['content/content.js']
            });
            await new Promise(resolve => setTimeout(resolve, 500));
            return true;
        } catch (error) {
            console.error('Failed to inject content script:', error);
            return false;
        }
    }

    async function sendMessageToContentScript(tabId, message) {
        return new Promise((resolve) => {
            chrome.tabs.sendMessage(tabId, message, (response) => {
                if (chrome.runtime.lastError) {
                    resolve(null);
                } else {
                    resolve(response);
                }
            });
        });
    }
});