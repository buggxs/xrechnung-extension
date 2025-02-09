// Initialize extension settings
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ settings: { darkMode: false } });
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'openViewer') {
      const viewerUrl = chrome.runtime.getURL('viewer/viewer.html') + 
          '?data=' + encodeURIComponent(JSON.stringify(request.data.invoiceData)) +
          '&xml=' + encodeURIComponent(request.data.originalXML) +
          '&settings=' + encodeURIComponent(JSON.stringify(request.data.settings));
      
      chrome.tabs.create({ url: viewerUrl }, (tab) => {
          console.log('Viewer tab created:', tab.id);
      });
  }
});