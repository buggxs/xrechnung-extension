/* exported XRechnungParser, XmlPathReader */
/** @type {string} */
const CAC_NAMESPACE =
  'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2';
/** @type {string} */
const CII_NAMESPACE =
  'urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100';
/** @type {Object<string, string>} */
const NAMESPACES = {
  cac: CAC_NAMESPACE,
  cbc: 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2',
  rsm: CII_NAMESPACE,
  ram: 'urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100',
  udt: 'urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100',
  qdt: 'urn:un:unece:uncefact:data:standard:QualifiedDataType:100',
};
/** @type {string[]} */
const UBL_NAMESPACES = [
  'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2',
  'urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2',
];
/** @type {string[]} */
const LINE_ELEMENTS = ['InvoiceLine', 'CreditNoteLine', 'SubInvoiceLine'];
/** @type {RegExp} */
const NOTE_SUBJECT_CODE = /^#[A-Z]{3}#\s*/;

class UnsupportedInvoiceError extends Error {}

/**
 * Reads values along paths of direct children ("cac:Party/cbc:Name"), so nested or
 * extension elements with the same name can never replace a value.
 */
class XmlPathReader {
  children(parent, path) {
    return path
      .split('/')
      .reduce(
        (elements, step) =>
          elements.flatMap((element) => this.directChildren(element, step)),
        parent ? [parent] : [],
      );
  }

  directChildren(element, step) {
    /** @type {string[]} */
    const [prefix, localName] = step.split(':');
    /** @type {string} */
    const namespace = NAMESPACES[prefix];

    return Array.from(element.children).filter(
      (child) =>
        child.namespaceURI === namespace && child.localName === localName,
    );
  }

  child(parent, path) {
    return this.children(parent, path)[0];
  }

  text(parent, path) {
    return this.child(parent, path)?.textContent.trim() ?? '';
  }

  texts(parent, path) {
    return this.children(parent, path)
      .map((element) => element.textContent.trim())
      .filter(Boolean);
  }
}

/**
 * Reads UBL invoices and hands CII invoices to XRechnungCiiParser. Both return the
 * same model. Never calculates amounts.
 */
class XRechnungParser extends XmlPathReader {
  parse(xmlString) {
    /** @type {Document} */
    const xmlDocument = new DOMParser().parseFromString(
      xmlString,
      'application/xml',
    );
    this.assertSupported(xmlDocument);
    /** @type {Element} */
    const root = xmlDocument.documentElement;

    return root.namespaceURI === CII_NAMESPACE
      ? new XRechnungCiiParser().parseInvoice(root)
      : this.parseInvoice(root);
  }

  assertSupported(xmlDocument) {
    if (xmlDocument.getElementsByTagName('parsererror').length) {
      throw new UnsupportedInvoiceError('Die Datei ist kein gültiges XML.');
    }
    /** @type {string|null} */
    const namespace = xmlDocument.documentElement.namespaceURI;
    if (namespace !== CII_NAMESPACE && !UBL_NAMESPACES.includes(namespace)) {
      throw new UnsupportedInvoiceError(
        'Die Datei ist keine XRechnung im UBL- oder CII-Format.',
      );
    }
  }

  parseInvoice(root) {
    /** @type {string} */
    const currency = this.text(root, 'cbc:DocumentCurrencyCode');

    return {
      currency,
      header: this.parseHeader(root),
      seller: this.parseSeller(
        this.child(root, 'cac:AccountingSupplierParty/cac:Party'),
      ),
      buyer: this.parseParty(
        this.child(root, 'cac:AccountingCustomerParty/cac:Party'),
      ),
      payee: this.parseParty(this.child(root, 'cac:PayeeParty')),
      delivery: this.parseDelivery(root),
      lines: this.parseLines(root),
      payment: this.parsePayment(root),
      totals: this.parseTotals(root, currency),
      notes: this.parseNotes(root),
      documents: this.parseDocuments(root),
    };
  }

  parseNotes(root) {
    // UBL puts the subject code (BT-21) in front of the note text: "#ADU#Text".
    return this.texts(root, 'cbc:Note')
      .map((note) => note.replace(NOTE_SUBJECT_CODE, ''))
      .filter(Boolean);
  }

  parseHeader(root) {
    return {
      isCreditNote: root.localName === 'CreditNote',
      typeCode:
        this.text(root, 'cbc:InvoiceTypeCode') ||
        this.text(root, 'cbc:CreditNoteTypeCode'),
      number: this.text(root, 'cbc:ID'),
      issueDate: this.text(root, 'cbc:IssueDate'),
      dueDate:
        this.text(root, 'cbc:DueDate') ||
        this.text(root, 'cac:PaymentMeans/cbc:PaymentDueDate'),
      period: this.parsePeriod(root),
      buyerReference: this.text(root, 'cbc:BuyerReference'),
      orderReference: this.text(root, 'cac:OrderReference/cbc:ID'),
      contractReference: this.text(
        root,
        'cac:ContractDocumentReference/cbc:ID',
      ),
      projectReference: this.text(root, 'cac:ProjectReference/cbc:ID'),
      despatchReference: this.text(
        root,
        'cac:DespatchDocumentReference/cbc:ID',
      ),
      previousInvoices: this.texts(
        root,
        'cac:BillingReference/cac:InvoiceDocumentReference/cbc:ID',
      ),
    };
  }

  parseParty(party) {
    if (!party) return null;

    return {
      name:
        this.text(party, 'cac:PartyLegalEntity/cbc:RegistrationName') ||
        this.text(party, 'cac:PartyName/cbc:Name'),
      tradingName: this.text(party, 'cac:PartyName/cbc:Name'),
      address: this.parseAddress(this.child(party, 'cac:PostalAddress')),
      vatId: this.findTaxId(party, true),
      taxNumber: this.findTaxId(party, false),
      contact: this.text(party, 'cac:Contact/cbc:Name'),
      phone: this.text(party, 'cac:Contact/cbc:Telephone'),
      email: this.text(party, 'cac:Contact/cbc:ElectronicMail'),
    };
  }

  parseSeller(party) {
    if (!party) return null;

    return {
      ...this.parseParty(party),
      registrationId: this.text(party, 'cac:PartyLegalEntity/cbc:CompanyID'),
      legalInformation: this.text(
        party,
        'cac:PartyLegalEntity/cbc:CompanyLegalForm',
      ),
    };
  }

  parseAddress(address) {
    if (!address) return [];

    return [
      this.text(address, 'cbc:StreetName'),
      this.text(address, 'cbc:AdditionalStreetName'),
      this.text(address, 'cac:AddressLine/cbc:Line'),
      [this.text(address, 'cbc:PostalZone'), this.text(address, 'cbc:CityName')]
        .join(' ')
        .trim(),
      this.text(address, 'cac:Country/cbc:IdentificationCode'),
    ].filter(Boolean);
  }

  findTaxId(party, isVat) {
    /** @type {Element|undefined} */
    const taxScheme = this.children(party, 'cac:PartyTaxScheme').find(
      (scheme) =>
        (this.text(scheme, 'cac:TaxScheme/cbc:ID').toUpperCase() === 'VAT') ===
        isVat,
    );

    return this.text(taxScheme, 'cbc:CompanyID');
  }

  parseDelivery(root) {
    /** @type {Element|undefined} */
    const delivery = this.child(root, 'cac:Delivery');
    if (!delivery) return null;

    return {
      name: this.text(delivery, 'cac:DeliveryParty/cac:PartyName/cbc:Name'),
      date: this.text(delivery, 'cbc:ActualDeliveryDate'),
      address: this.parseAddress(
        this.child(delivery, 'cac:DeliveryLocation/cac:Address'),
      ),
    };
  }

  parseLines(parent, depth = 0) {
    return Array.from(parent.children)
      .filter(
        (element) =>
          element.namespaceURI === CAC_NAMESPACE &&
          LINE_ELEMENTS.includes(element.localName),
      )
      .flatMap((line) => [
        this.parseLine(line, depth),
        ...this.parseLines(line, depth + 1),
      ]);
  }

  parseLine(line, depth) {
    /** @type {Element|undefined} */
    const quantity =
      this.child(line, 'cbc:InvoicedQuantity') ??
      this.child(line, 'cbc:CreditedQuantity');

    return {
      depth,
      id: this.text(line, 'cbc:ID'),
      quantity: quantity?.textContent.trim() ?? '',
      unitCode: quantity?.getAttribute('unitCode') ?? '',
      amount: this.text(line, 'cbc:LineExtensionAmount'),
      price: this.text(line, 'cac:Price/cbc:PriceAmount'),
      baseQuantity: this.text(line, 'cac:Price/cbc:BaseQuantity'),
      period: this.parsePeriod(line),
      notes: this.texts(line, 'cbc:Note'),
      allowances: this.parseAllowances(line),
      ...this.parseItem(this.child(line, 'cac:Item')),
    };
  }

  parseItem(item) {
    return {
      name: this.text(item, 'cbc:Name'),
      description: this.text(item, 'cbc:Description'),
      sellerItemId: this.text(item, 'cac:SellersItemIdentification/cbc:ID'),
      buyerItemId: this.text(item, 'cac:BuyersItemIdentification/cbc:ID'),
      originCountry: this.text(
        item,
        'cac:OriginCountry/cbc:IdentificationCode',
      ),
      classification: this.text(
        item,
        'cac:CommodityClassification/cbc:ItemClassificationCode',
      ),
      vatRate: this.text(item, 'cac:ClassifiedTaxCategory/cbc:Percent'),
      vatCategory: this.text(item, 'cac:ClassifiedTaxCategory/cbc:ID'),
      properties: this.children(item, 'cac:AdditionalItemProperty').map(
        (property) => ({
          name: this.text(property, 'cbc:Name'),
          value: this.text(property, 'cbc:Value'),
        }),
      ),
    };
  }

  parsePeriod(parent) {
    return {
      start: this.text(parent, 'cac:InvoicePeriod/cbc:StartDate'),
      end: this.text(parent, 'cac:InvoicePeriod/cbc:EndDate'),
    };
  }

  parseAllowances(parent) {
    return this.children(parent, 'cac:AllowanceCharge').map((allowance) => ({
      isCharge: ['true', '1'].includes(
        this.text(allowance, 'cbc:ChargeIndicator'),
      ),
      reason: this.text(allowance, 'cbc:AllowanceChargeReason'),
      amount: this.text(allowance, 'cbc:Amount'),
    }));
  }

  parsePayment(root) {
    return {
      means: this.children(root, 'cac:PaymentMeans').map((means) =>
        this.parsePaymentMeans(means),
      ),
      terms: this.texts(root, 'cac:PaymentTerms/cbc:Note'),
    };
  }

  parsePaymentMeans(means) {
    return {
      code: this.text(means, 'cbc:PaymentMeansCode'),
      text:
        this.child(means, 'cbc:PaymentMeansCode')
          ?.getAttribute('name')
          ?.trim() ?? '',
      reference: this.text(means, 'cbc:PaymentID'),
      account: this.text(means, 'cac:PayeeFinancialAccount/cbc:ID'),
      accountHolder: this.text(means, 'cac:PayeeFinancialAccount/cbc:Name'),
      bic: this.text(
        means,
        'cac:PayeeFinancialAccount/cac:FinancialInstitutionBranch/cbc:ID',
      ),
      cardNumber: this.text(
        means,
        'cac:CardAccount/cbc:PrimaryAccountNumberID',
      ),
      mandate: this.text(means, 'cac:PaymentMandate/cbc:ID'),
      debitedAccount: this.text(
        means,
        'cac:PaymentMandate/cac:PayerFinancialAccount/cbc:ID',
      ),
    };
  }

  parseTotals(root, currency) {
    /** @type {Element|undefined} */
    const monetary = this.child(root, 'cac:LegalMonetaryTotal');
    /** @type {Element|undefined} */
    const taxTotal = this.findTaxTotal(root, currency);

    return {
      lineTotal: this.text(monetary, 'cbc:LineExtensionAmount'),
      allowances: this.text(monetary, 'cbc:AllowanceTotalAmount'),
      charges: this.text(monetary, 'cbc:ChargeTotalAmount'),
      net: this.text(monetary, 'cbc:TaxExclusiveAmount'),
      tax: this.text(taxTotal, 'cbc:TaxAmount'),
      gross: this.text(monetary, 'cbc:TaxInclusiveAmount'),
      prepaid: this.text(monetary, 'cbc:PrepaidAmount'),
      rounding: this.text(monetary, 'cbc:PayableRoundingAmount'),
      payable: this.text(monetary, 'cbc:PayableAmount'),
      allowanceDetails: this.parseAllowances(root),
      taxDetails: this.parseTaxDetails(taxTotal),
      thirdPartyPayments: this.texts(root, 'cac:PrepaidPayment/cbc:PaidAmount'),
    };
  }

  findTaxTotal(root, currency) {
    // A second TaxTotal may state the tax in the accounting currency, so match the document currency.
    return this.children(root, 'cac:TaxTotal').find(
      (total) =>
        this.child(total, 'cbc:TaxAmount')?.getAttribute('currencyID') ===
        currency,
    );
  }

  parseTaxDetails(taxTotal) {
    return this.children(taxTotal, 'cac:TaxSubtotal').map((subtotal) => ({
      base: this.text(subtotal, 'cbc:TaxableAmount'),
      amount: this.text(subtotal, 'cbc:TaxAmount'),
      rate: this.text(subtotal, 'cac:TaxCategory/cbc:Percent'),
      category: this.text(subtotal, 'cac:TaxCategory/cbc:ID'),
      exemptionReason: this.text(
        subtotal,
        'cac:TaxCategory/cbc:TaxExemptionReason',
      ),
      exemptionReasonCode: this.text(
        subtotal,
        'cac:TaxCategory/cbc:TaxExemptionReasonCode',
      ),
    }));
  }

  parseDocuments(root) {
    return this.children(root, 'cac:AdditionalDocumentReference').map(
      (reference) => ({
        id: this.text(reference, 'cbc:ID'),
        description: this.text(reference, 'cbc:DocumentDescription'),
      }),
    );
  }
}
