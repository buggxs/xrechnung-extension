/** @type {string} */
const STORAGE_ERROR = 'Die Rechnung ist zu groß oder der Zwischenspeicher ist voll. ' +
    'Bitte andere Rechnungs-Tabs schließen und die Datei erneut öffnen.';
/** @type {string} */
const EXPIRED_ERROR = 'Diese Ansicht ist abgelaufen. Bitte die XML-Datei erneut öffnen.';
/** @type {string} */
const UNEXPECTED_ERROR = 'Die Rechnung konnte nicht angezeigt werden.';
/** @type {HTMLElement} */
const viewerRoot = document.getElementById('viewer-root');

function createParagraph(className, text) {
    /** @type {HTMLParagraphElement} */
    const paragraph = document.createElement('p');
    paragraph.className = className;
    paragraph.textContent = text;

    return paragraph;
}

function describeSource(source) {
    /** @type {URL} */
    const url = new URL(source);

    return url.protocol === 'file:'
        ? 'Quelle: lokale Datei'
        : `Quelle: Webseite ${url.host}. Absender und Bankverbindung vor einer Zahlung prüfen.`;
}

function downloadXml(xml) {
    /** @type {string} */
    const url = URL.createObjectURL(new Blob([xml], { type: 'application/xml' }));
    /** @type {HTMLAnchorElement} */
    const link = document.createElement('a');
    link.href = url;
    link.download = 'invoice.xml';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function showInvoice(xml, source) {
    /** @type {object} */
    const invoice = new XRechnungParser().parse(xml);
    viewerRoot.replaceChildren(
        createParagraph('source', describeSource(source)),
        new XRechnungRenderer(invoice).render()
    );
    viewerRoot.querySelector('.download-btn').addEventListener('click', () => downloadXml(xml));
}

async function loadInvoice(params) {
    if (params.has('error')) throw new UnsupportedInvoiceError(STORAGE_ERROR);
    /** @type {string|null} */
    const id = params.get('id');
    /** @type {{xml: string, source: string}|undefined} */
    const entry = id ? (await chrome.storage.session.get(id))[id] : undefined;
    if (!entry) throw new UnsupportedInvoiceError(EXPIRED_ERROR);
    chrome.runtime.sendMessage({ action: 'viewerOpened', id });

    return entry;
}

async function initViewer() {
    try {
        /** @type {{xml: string, source: string}} */
        const { xml, source } = await loadInvoice(new URLSearchParams(location.search));
        showInvoice(xml, source);
    } catch (error) {
        /** @type {string} */
        const text = error instanceof UnsupportedInvoiceError ? error.message : UNEXPECTED_ERROR;
        viewerRoot.replaceChildren(createParagraph('message', text));
    }
}

initViewer();
