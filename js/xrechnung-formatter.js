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
