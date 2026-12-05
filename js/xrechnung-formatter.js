/* exported XRechnungFormatter */
/** @type {string} */
const NOT_SPECIFIED = 'Nicht angegeben';
/** @type {RegExp} */
const DECIMAL_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;
/** @type {RegExp} */
const SKONTO_PATTERN =
  /#SKONTO#TAGE=(\d+)#PROZENT=(\d+(?:\.\d+)?)#(?:BASISBETRAG=(-?\d+(?:\.\d+)?)#)?/g;
/** @type {Map<string, string>} */
const UNIT_NAMES = new Map(
  Object.entries({
    H87: 'Stück',
    EA: 'Stück',
    C62: 'Einheit(en)',
    XPP: 'Stück',
    KGM: 'kg',
    GRM: 'g',
    TNE: 't',
    MTR: 'm',
    CMT: 'cm',
    MMT: 'mm',
    MTK: 'm²',
    MTQ: 'm³',
    LTR: 'l',
    MLT: 'ml',
    KWH: 'kWh',
    SEC: 'Sek.',
    MIN: 'Min.',
    HUR: 'Std.',
    DAY: 'Tag(e)',
    WEE: 'Woche(n)',
    MON: 'Monat(e)',
    ANN: 'Jahr(e)',
    LS: 'pauschal',
    DZN: 'Dutzend',
    PR: 'Paar',
    SET: 'Set',
  }),
);
/** @type {Map<string, string>} */
const VAT_CATEGORIES = new Map(
  Object.entries({
    S: 'Standard',
    Z: 'Nullsatz',
    E: 'Befreit',
    AE: 'Reverse Charge',
    O: 'Nicht steuerbar',
    K: 'Innergemeinschaftlich',
    G: 'Export',
    L: 'IGIC',
    M: 'IPSI',
  }),
);
/** @type {Map<string, string>} */
const PAYMENT_MEANS = new Map(
  Object.entries({
    1: 'Nicht festgelegt',
    10: 'Barzahlung',
    20: 'Scheck',
    30: 'Überweisung',
    31: 'Banküberweisung (Lastschrifttransfer)',
    42: 'Zahlung auf Bankkonto',
    48: 'Kartenzahlung',
    49: 'Lastschrift',
    54: 'Kreditkarte',
    55: 'Debitkarte',
    57: 'Dauerauftrag',
    58: 'SEPA-Überweisung',
    59: 'SEPA-Lastschrift',
    68: 'Online-Bezahldienst',
    97: 'Verrechnung zwischen Partnern',
    ZZZ: 'Individuell vereinbart',
  }),
);
/** @type {Map<string, string>} */
const EXEMPTION_REASONS = new Map(
  Object.entries({
    'VATEX-EU-AE': 'Steuerschuldnerschaft des Leistungsempfängers',
    'VATEX-EU-IC': 'Innergemeinschaftliche Lieferung',
    'VATEX-EU-G': 'Ausfuhr',
    'VATEX-EU-O': 'Nicht steuerbar',
  }),
);
// Codes like VATEX-EU-132-1A name an article of the VAT directive, its paragraph and point.
/** @type {RegExp} */
const VAT_DIRECTIVE_EXEMPTION_PATTERN =
  /^VATEX-EU-(132|143|148|151)(?:-(\d*)([A-Z]*))?$/;
/** @type {Map<string, string>} */
const DOCUMENT_TITLES = new Map(
  Object.entries({
    326: 'Teilrechnung',
    380: 'Rechnung',
    381: 'Gutschrift',
    384: 'Korrigierte Rechnung',
    389: 'Gutschrift im Gutschriftverfahren',
    875: 'Abschlagsrechnung Bau',
    876: 'Teilschlussrechnung Bau',
    877: 'Schlussrechnung Bau',
  }),
);

/** Formats raw XML values for display without changing their meaning. */
class XRechnungFormatter {
  constructor(currency) {
    this.currency = currency;
  }

  amount(value) {
    if (!value) return NOT_SPECIFIED;
    if (!DECIMAL_PATTERN.test(value)) return `${value} (ungültiger Betrag)`;

    try {
      return this.currencyFormat(value).format(value);
    } catch {
      return `${value} ${this.currency}`.trim();
    }
  }

  currencyFormat(value) {
    /** @type {number} */
    const decimals = value.split('.')[1]?.replace(/0+$/, '').length ?? 0;

    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: this.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: Math.min(Math.max(2, decimals), 20),
    });
  }

  number(value) {
    return DECIMAL_PATTERN.test(value)
      ? new Intl.NumberFormat('de-DE', { maximumFractionDigits: 20 }).format(
          value,
        )
      : value;
  }

  date(value) {
    /** @type {RegExpMatchArray|null} */
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

    return match ? `${match[3]}.${match[2]}.${match[1]}` : value;
  }

  period({ start, end }) {
    return start || end ? `${this.date(start)} bis ${this.date(end)}` : '';
  }

  quantity(value, unitCode) {
    return value
      ? `${this.number(value)} ${UNIT_NAMES.get(unitCode) ?? unitCode}`.trim()
      : '';
  }

  vat(rate, category) {
    /** @type {string} */
    const categoryName = VAT_CATEGORIES.get(category) ?? category;

    return [
      rate && `${this.number(rate)} %`,
      categoryName && `(${categoryName})`,
    ]
      .filter(Boolean)
      .join(' ');
  }

  paymentMeans(code, text) {
    /** @type {string} */
    const name = PAYMENT_MEANS.get(code) ?? (code ? `Code ${code}` : '');
    /** @type {boolean} */
    const isTextRedundant = !text || text.toLowerCase() === name.toLowerCase();
    if (!name || isTextRedundant) return name || text;

    return `${name} (${text})`;
  }

  exemptionReason(text, code) {
    if (text || !code) return text;
    /** @type {string} */
    const normalizedCode = code.toUpperCase();
    /** @type {string|undefined} */
    const name =
      EXEMPTION_REASONS.get(normalizedCode) ??
      this.vatDirectiveExemption(normalizedCode);

    return name ? `${name} (${code})` : code;
  }

  vatDirectiveExemption(code) {
    /** @type {RegExpMatchArray|null} */
    const match = code.match(VAT_DIRECTIVE_EXEMPTION_PATTERN);
    if (!match) return undefined;
    /** @type {string[]} */
    const [, article, paragraph, point] = match;

    return [
      `Steuerbefreiung nach Art. ${article}`,
      paragraph && `Abs. ${paragraph}`,
      point && `Buchst. ${point.toLowerCase()}`,
      'MwStSystRL',
    ]
      .filter(Boolean)
      .join(' ');
  }

  title({ isCreditNote, typeCode }) {
    return (
      DOCUMENT_TITLES.get(typeCode) ??
      (isCreditNote ? 'Gutschrift' : 'Rechnung')
    );
  }

  paymentTerms(note) {
    return note
      .replace(
        SKONTO_PATTERN,
        (match, days, percent, base) =>
          `Skonto: ${this.number(percent)} % bei Zahlung innerhalb von ${days} Tagen` +
          (base ? ` auf ${this.amount(base)}` : ''),
      )
      .trim();
  }
}
