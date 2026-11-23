// Invoices only live in session storage: in memory, readable by extension pages, never part of a URL.
async function storeInvoice(xml, source) {
    /** @type {string} */
    const id = crypto.randomUUID();
    await chrome.storage.session.set({ [id]: { xml, source } });

    return id;
}

async function createViewerQuery(xml, source) {
    try {
        return `id=${await storeInvoice(xml, source)}`;
    } catch {
        return 'error=storage';
    }
}

async function openViewer(xml, source) {
    /** @type {string} */
    const query = await createViewerQuery(xml, source);
    await chrome.tabs.create({ url: chrome.runtime.getURL(`viewer/viewer.html?${query}`) });
}

async function linkInvoiceToTab(id, tabId) {
    await chrome.storage.session.set({ [`tab:${tabId}`]: id });
}

async function forgetInvoice(tabId) {
    /** @type {string} */
    const key = `tab:${tabId}`;
    /** @type {string|undefined} */
    const id = (await chrome.storage.session.get(key))[key];
    if (id) await chrome.storage.session.remove([key, id]);
}

function isViewer(sender) {
    return Boolean(sender.url?.startsWith(chrome.runtime.getURL('viewer/viewer.html')));
}

chrome.runtime.onMessage.addListener((request, sender) => {
    if (sender.id !== chrome.runtime.id || !sender.tab) return;

    if (request.action === 'openViewer' && typeof request.xml === 'string') {
        // The browser provides sender.url, so a page cannot fake the displayed source.
        openViewer(request.xml, sender.url);
    } else if (request.action === 'viewerOpened' && isViewer(sender)) {
        linkInvoiceToTab(request.id, sender.tab.id);
    }
});

chrome.tabs.onRemoved.addListener(forgetInvoice);
