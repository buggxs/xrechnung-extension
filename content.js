// content.js

console.log('XRechnung Viewer Extension loaded');

function isXRechnungXML(content) {
  return content.includes('urn:cen.eu:en16931:2017') || 
         content.includes('xrechnung') ||
         content.includes('Invoice xmlns');
}

function openViewerTab(originalXML, invoiceData, settings) {
    // Send message to background script to open viewer
    chrome.runtime.sendMessage({
        action: 'openViewer',
        data: {
            invoiceData: invoiceData,
            originalXML: originalXML,
            settings: settings
        }
    });
}

function init() {
    console.log('XRechnung Viewer init started');
    console.log('Content type:', document.contentType);
    
    // Get the XML content before we modify anything
    const originalXML = document.documentElement.outerHTML;
    console.log('Content includes XRechnung?', isXRechnungXML(originalXML));

    // Check if this is an XML file containing XRechnung
    if ((document.contentType === 'application/xml' || 
         document.contentType === 'text/xml' ||
         document.contentType === 'text/plain') && 
        isXRechnungXML(originalXML)) {
        
        console.log('XRechnung document detected, beginning transformation');
        
        try {
            // Create parser instance
            const parser = new XRechnungParser();
            
            // Parse the XML
            const invoiceData = parser.parseXRechnung(originalXML);
            console.log('Parsed invoice data:', invoiceData);
            
            // Get dark mode setting and open viewer
            chrome.storage.local.get('settings', ({ settings }) => {
                openViewerTab(originalXML, invoiceData, settings);
                console.log('Opening XRechnung viewer tab');
            });
        } catch (error) {
            console.error('Error parsing/rendering XRechnung:', error);
        }
    } else {
        console.log('Not an XRechnung document, no transformation needed');
    }
}

// Run on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}