document.addEventListener('DOMContentLoaded', () => {
    const darkModeToggle = document.getElementById('darkMode');
    
    chrome.storage.local.get('settings', ({ settings }) => {
      darkModeToggle.checked = settings.darkMode;
    });
    
    darkModeToggle.addEventListener('change', (e) => {
      chrome.storage.local.set({
        settings: { darkMode: e.target.checked }
      });
    });
  });