/* exported XRechnungRenderer */
/** @type {string} */
const FALLBACK_FILE_NAME = 'rechnung';
/** @type {number} */
const MAX_FILE_NAME_LENGTH = 100;
/** @type {string} */
const SHEET_FOOTER_TEXT =
  'Dargestellt mit XRechnung Viewer. Maßgeblich ist die Original-XML.';
/**
 * Builds the invoice view from DOM nodes. Invoice values are only added as text,
 * never as HTML, because every invoice is untrusted input.
 */
class XRechnungRenderer {
  constructor(invoice) {
    this.invoice = invoice;
    this.format = new XRechnungFormatter(invoice.currency);
  }

  render() {
    return this.element('article', 'invoice-viewer', [
      this.renderHeader(),
      this.renderParties(),
      this.renderDelivery(),
      this.renderLines(),
      this.renderTotals(),
      this.renderPayment(),
      this.renderTextSection('Hinweise', this.invoice.notes),
      this.renderDocuments(),
      this.element('footer', 'sheet-footer', [SHEET_FOOTER_TEXT]),
    ]);
  }

  renderActionBar() {
    return this.element('div', 'action-bar', [
      this.button('button primary', 'print', 'Drucken / als PDF speichern'),
      this.button('button secondary', 'download', 'Original-XML herunterladen'),
    ]);
  }

  documentTitle() {
    /** @type {string} */
    const heading = [
      this.format.title(this.invoice.header),
      singleLine(this.invoice.header.number),
    ]
      .filter(Boolean)
      .join(' ');
    /** @type {string} */
    const sellerName = singleLine(this.invoice.seller?.name);

    return sellerName ? `${heading} – ${sellerName}` : heading;
  }

  xmlFileName() {
    /** @type {string} */
    const safeName = singleLine(this.invoice.header.number)
      .replace(/[^\p{L}\p{N}_-]+/gu, '_')
      .replace(/^[_-]+|[_-]+$/g, '')
      .slice(0, MAX_FILE_NAME_LENGTH);
    /** @type {boolean} */
    const hasReadableName = /[\p{L}\p{N}]/u.test(safeName);

    return `${hasReadableName ? safeName : FALLBACK_FILE_NAME}.xml`;
  }

  renderHeader() {
    return this.element('header', 'header', [
      this.element('h1', '', [
        `${this.format.title(this.invoice.header)} `,
        this.field('number', this.invoice.header.number),
      ]),
      ...this.renderHeaderDetails(this.invoice.header),
    ]);
  }

  renderHeaderDetails(header) {
    return [
      this.detail('Datum', this.format.date(header.issueDate)),
      this.detail('Fällig am', this.format.date(header.dueDate)),
      this.detail('Abrechnungszeitraum', this.format.period(header.period)),
      this.detail('Käuferreferenz / Leitweg-ID', header.buyerReference),
      this.detail('Bestellreferenz', header.orderReference),
      this.detail('Vertragsreferenz', header.contractReference),
      this.detail('Projektreferenz', header.projectReference),
      this.detail('Lieferschein-Nr.', header.despatchReference),
      this.detail('Vorherige Rechnung', header.previousInvoices.join(', ')),
    ];
  }

  renderParties() {
    return this.element('div', 'parties', [
      this.renderParty('Verkäufer', this.invoice.seller),
      this.renderParty('Käufer', this.invoice.buyer),
      this.renderParty('Abweichender Zahlungsempfänger', this.invoice.payee),
    ]);
  }

  renderParty(title, party) {
    if (!party) return null;

    return this.section(title, [
      this.element('p', 'name', [party.name || NOT_SPECIFIED]),
      party.tradingName !== party.name &&
        this.detail('Handelsname', party.tradingName),
      ...party.address.map((line) => this.element('p', '', [line])),
      this.detail('USt-IdNr.', party.vatId),
      this.detail('Steuernummer', party.taxNumber),
      this.detail('Registernummer', party.registrationId),
      this.detail('Rechtliche Angaben', party.legalInformation),
      this.detail('Kontakt', party.contact),
      this.detail('Telefon', party.phone),
      this.detail('E-Mail', party.email),
    ]);
  }

  renderDelivery() {
    /** @type {{name: string, date: string, address: string[]}|null} */
    const delivery = this.invoice.delivery;
    if (!delivery) return null;

    return this.section('Lieferung', [
      this.detail('Empfänger', delivery.name),
      this.detail('Lieferdatum', this.format.date(delivery.date)),
      this.detail('Adresse', delivery.address.join(', ')),
    ]);
  }

  renderLines() {
    if (!this.invoice.lines.length)
      return this.section('Positionen', ['Keine Positionen vorhanden']);

    return this.section('Positionen', [
      this.element('div', 'table-scroll', [
        this.element('table', '', [
          this.renderLineHead(),
          this.element(
            'tbody',
            '',
            this.invoice.lines.map((line) => this.renderLine(line)),
          ),
        ]),
      ]),
    ]);
  }

  renderLineHead() {
    /** @type {string[]} */
    const titles = ['Beschreibung', 'Menge', 'Einzelpreis', 'MwSt.', 'Netto'];

    return this.element('thead', '', [
      this.element(
        'tr',
        '',
        titles.map((title) => this.element('th', '', [title])),
      ),
    ]);
  }

  renderLine(line) {
    return this.element('tr', line.depth ? 'sub-line' : '', [
      this.element('td', '', [
        this.element('strong', '', [
          `${'↳ '.repeat(line.depth)}${line.name || line.description}`,
        ]),
        ...this.renderLineDetails(line),
      ]),
      this.element('td', '', [
        this.format.quantity(line.quantity, line.unitCode),
      ]),
      this.element('td', '', [this.formatPrice(line)]),
      this.element('td', '', [this.format.vat(line.vatRate, line.vatCategory)]),
      this.element('td', 'amount', [this.format.amount(line.amount)], {
        lineAmount: line.id,
      }),
    ]);
  }

  renderLineDetails(line) {
    return [
      line.name &&
        line.description &&
        this.element('p', 'item-details', [line.description]),
      this.detail('Zeitraum', this.format.period(line.period)),
      this.detail('Verkäufer-Art.-Nr.', line.sellerItemId),
      this.detail('Käufer-Art.-Nr.', line.buyerItemId),
      this.detail('Ursprungsland', line.originCountry),
      this.detail('Klassifizierung', line.classification),
      ...line.properties.map((property) =>
        this.detail(property.name, property.value),
      ),
      ...line.allowances.map((allowance) => this.renderAllowance(allowance)),
      ...line.notes.map((note) => this.element('p', 'item-details', [note])),
    ];
  }

  formatPrice({ price, baseQuantity }) {
    if (!price) return '';
    /** @type {boolean} */
    const hasBaseQuantity = Boolean(baseQuantity) && Number(baseQuantity) !== 1;

    return (
      this.format.amount(price) +
      (hasBaseQuantity ? ` je ${this.format.number(baseQuantity)}` : '')
    );
  }

  renderAllowance({ isCharge, reason, amount }) {
    /** @type {string} */
    const type = isCharge ? 'Zuschlag' : 'Nachlass';

    return this.detail(
      reason ? `${type} (${reason})` : type,
      this.format.amount(amount),
    );
  }

  renderTotals() {
    /** @type {object} */
    const totals = this.invoice.totals;

    return this.section(
      'Rechnungssummen',
      [
        this.totalRow('Summe Positionen', 'lineTotal'),
        this.totalRow('Nachlässe', 'allowances', true),
        this.totalRow('Zuschläge', 'charges', true),
        ...totals.allowanceDetails.map((allowance) =>
          this.renderAllowance(allowance),
        ),
        this.totalRow('Nettobetrag', 'net'),
        ...totals.taxDetails.map((tax) => this.renderTaxDetail(tax)),
        this.totalRow('Umsatzsteuer', 'tax'),
        this.totalRow('Gesamtbetrag', 'gross'),
        this.totalRow('Bereits gezahlt', 'prepaid', true),
        this.totalRow('Rundung', 'rounding', true),
        ...totals.thirdPartyPayments.map((value) =>
          this.detail('Drittzahlung', this.format.amount(value)),
        ),
        this.totalRow('Zu zahlen', 'payable'),
      ],
      'totals',
    );
  }

  totalRow(label, key, isOptional = false) {
    /** @type {string} */
    const value = this.invoice.totals[key];
    if (isOptional && !value) return null;

    return this.element(
      'div',
      `total-row ${key === 'payable' ? 'grand-total' : ''}`,
      [
        this.element('span', '', [`${label}:`]),
        this.field(key, this.format.amount(value)),
      ],
    );
  }

  renderTaxDetail({
    base,
    amount,
    rate,
    category,
    exemptionReason,
    exemptionReasonCode,
  }) {
    return this.element('div', 'tax-detail', [
      this.detail(
        this.format.vat(rate, category),
        `${this.format.amount(amount)} auf ${this.format.amount(base)}`,
      ),
      this.detail(
        'Befreiungsgrund',
        this.format.exemptionReason(exemptionReason, exemptionReasonCode),
      ),
    ]);
  }

  renderPayment() {
    /** @type {{means: object[], terms: string[]}} */
    const { means, terms } = this.invoice.payment;

    return this.section('Zahlungsinformationen', [
      !means.length && !terms.length && NOT_SPECIFIED,
      ...means.map((paymentMeans) => this.renderPaymentMeans(paymentMeans)),
      ...terms.map((note) =>
        this.element('p', '', [this.format.paymentTerms(note)]),
      ),
    ]);
  }

  renderPaymentMeans(means) {
    return this.element('div', 'payment-means', [
      this.detail(
        'Zahlungsart',
        this.format.paymentMeans(means.code, means.text),
      ),
      this.detail('IBAN / Konto', means.account, { iban: '' }),
      this.detail('Kontoinhaber', means.accountHolder),
      this.detail('BIC', means.bic),
      this.detail('Verwendungszweck', means.reference),
      this.detail('Karte', means.cardNumber),
      this.detail('Mandatsreferenz', means.mandate),
      this.detail('Abbuchung von', means.debitedAccount),
    ]);
  }

  renderDocuments() {
    return this.renderTextSection(
      'Begleitdokumente',
      this.invoice.documents.map(({ id, description }) =>
        [id, description].filter(Boolean).join(': '),
      ),
    );
  }

  renderTextSection(title, texts) {
    return texts.length
      ? this.section(
          title,
          texts.map((text) => this.element('p', '', [text])),
        )
      : null;
  }

  section(title, children, className = '') {
    return this.element('section', className, [
      this.element('h2', '', [title]),
      ...children,
    ]);
  }

  detail(label, value, dataset = {}) {
    if (!value) return null;

    return this.element('p', 'detail', [
      this.element('span', 'label', [`${label}: `]),
      this.element('span', '', [value], dataset),
    ]);
  }

  button(className, action, label) {
    /** @type {HTMLButtonElement} */
    const node = this.element('button', className, [label], { action });
    node.type = 'button';

    return node;
  }

  field(key, value) {
    return this.element('span', '', [value], { field: key });
  }

  element(tag, className, children = [], dataset = {}) {
    /** @type {HTMLElement} */
    const node = document.createElement(tag);
    node.className = className;
    Object.assign(node.dataset, dataset);
    // append() turns strings into text nodes, markup in invoice values stays inert.
    node.append(...children.filter(Boolean));

    return node;
  }
}

function singleLine(value) {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}
