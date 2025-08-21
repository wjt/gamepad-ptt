// Background script for Gamepad Push-to-Talk extension
chrome.runtime.onInstalled.addListener(async () => {
  // Set default settings on first install
  const result = await chrome.storage.sync.get(['gamepadButtons']);
  
  if (!result.gamepadButtons) {
    // Default to button 7 (index 7) for backwards compatibility
    await chrome.storage.sync.set({
      gamepadButtons: [7]
    });
    console.log('Gamepad Push-to-Talk: Default settings initialized');
  }
});

// Handle messages from content script or options page
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getSettings') {
    chrome.storage.sync.get(['gamepadButtons'])
      .then(result => {
        sendResponse({ 
          gamepadButtons: result.gamepadButtons || [7] 
        });
      })
      .catch(error => {
        console.error('Error getting settings:', error);
        sendResponse({ gamepadButtons: [7] });
      });
    return true; // Will respond asynchronously
  }
  
  if (request.action === 'saveSettings') {
    chrome.storage.sync.set({ 
      gamepadButtons: request.gamepadButtons 
    })
      .then(() => {
        console.log('Settings saved:', request.gamepadButtons);
        sendResponse({ success: true });
      })
      .catch(error => {
        console.error('Error saving settings:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true; // Will respond asynchronously
  }
});