/** @type {string[]} */
const INVOICE_NAMESPACES = [
    'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2',
    'urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2',
    'urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100'
];
/** @type {string[]} */
const XML_CONTENT_TYPES = ['application/xml', 'text/xml'];
/** @type {string} */
const CHROME_XML_SOURCE_ID = 'webkit-xml-viewer-source-xml';

function parsePlainText() {
    /** @type {string} */
    const text = document.body?.textContent.trim() ?? '';

    return new DOMParser().parseFromString(text, 'application/xml');
}

// Chrome replaces the root of unstyled XML with its own viewer and moves the source into a container.
function getXmlRoot() {
    if (XML_CONTENT_TYPES.includes(document.contentType)) {
        return document.getElementById(CHROME_XML_SOURCE_ID)?.firstElementChild ?? document.documentElement;
    }

    return document.contentType === 'text/plain' ? parsePlainText().documentElement : null;
}

function isInvoice(root) {
    return INVOICE_NAMESPACES.includes(root?.namespaceURI) &&
        !root.ownerDocument.getElementsByTagName('parsererror').length;
}

function openViewerForInvoice() {
    /** @type {Element|null} */
    const root = getXmlRoot();
    if (!isInvoice(root)) return;

    /** @type {string} */
    const xml = new XMLSerializer().serializeToString(root);
    chrome.runtime.sendMessage({ action: 'openViewer', xml });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', openViewerForInvoice);
} else {
    openViewerForInvoice();
}
