// Background service worker for the extension
chrome.runtime.onInstalled.addListener(() => {
    console.log('Fake News Detector extension installed');
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "getAnalysis") {
        // In a real implementation, this would call your ML model
        const mockAnalysis = {
            probability: Math.random(),
            verdict: Math.random() > 0.5 ? "FAKE" : "REAL",
            confidence: Math.random() * 100
        };
        sendResponse(mockAnalysis);
    }
    return true;
});