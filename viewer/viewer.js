const params = new URLSearchParams(window.location.search);
const invoiceDataStr = params.get('data');
const originalXML = params.get('xml');

if (invoiceDataStr) {
    const invoiceData = JSON.parse(decodeURIComponent(invoiceDataStr));
    
    // Get dark mode settings
    chrome.storage.local.get('settings', ({ settings }) => {
        // Create renderer and render invoice
        const renderer = new XRechnungRenderer(settings?.darkMode);
        const renderedHtml = renderer.render(invoiceData);
        
        // Add styles
        const styleElement = document.createElement('style');
        styleElement.textContent = getStyles(settings?.darkMode);
        document.head.appendChild(styleElement);
        
        // Insert rendered content
        document.getElementById('viewer-root').innerHTML = renderedHtml;
        
        // Add download handler
        document.querySelector('.download-btn')?.addEventListener('click', () => {
            const decodedXML = decodeURIComponent(originalXML);
            const blob = new Blob([decodedXML], { type: 'application/xml' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'invoice.xml';
            a.click();
            URL.revokeObjectURL(url);
        });
    });
}