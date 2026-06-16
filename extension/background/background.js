// ReqLite Service Worker
// Handles installation and background tasks

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('ReqLite installed');

    // Initialize storage with defaults
    chrome.storage.local.set({
      reqLite_history: [],
      reqLite_settings: {
        theme: 'dark',
        fontSize: 13,
        timeout: 30000
      }
    });
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_SETTINGS') {
    chrome.storage.local.get('reqLite_settings', (result) => {
      sendResponse(result.reqLite_settings || {});
    });
    return true; // Keep channel open for async response
  }
});
