/* exported XRechnungCiiParser */
/** @type {string[]} */
const CREDIT_NOTE_TYPE_CODES = [
  '81',
  '83',
  '261',
  '262',
  '296',
  '308',
  '381',
  '396',
  '420',
  '458',
  '532',
];
/** @type {string} */
const TRADE_TRANSACTION = 'rsm:SupplyChainTradeTransaction';
/** @type {string} */
const TENDER_DOCUMENT_TYPE = '50';
/** @type {RegExp} */
const DATE_102_PATTERN = /^(\d{4})(\d{2})(\d{2})$/;

/**
 * Reads XRechnung invoices in UN/CEFACT CII syntax into the same model as the UBL
 * parser. Only follows direct child paths and never calculates amounts.
 */
class XRechnungCiiParser extends XmlPathReader {
  parseInvoice(root) {
    /** @type {Element|undefined} */
    const exchangedDocument = this.child(root, 'rsm:ExchangedDocument');
    /** @type {Element|undefined} */
    const transaction = this.child(root, TRADE_TRANSACTION);
    if (!exchangedDocument || !transaction) {
      throw new UnsupportedInvoiceError(
        'Die Datei ist keine vollständige XRechnung im CII-Format.',
      );
    }

    return this.parseSections({
      exchangedDocument,
      agreement: this.child(transaction, 'ram:ApplicableHeaderTradeAgreement'),
      delivery: this.child(transaction, 'ram:ApplicableHeaderTradeDelivery'),
      settlement: this.child(
        transaction,
        'ram:ApplicableHeaderTradeSettlement',
      ),
      lineItems: this.children(
        transaction,
        'ram:IncludedSupplyChainTradeLineItem',
      ),
    });
  }

  parseSections(sections) {
    /** @type {string} */
    const currency = this.text(sections.settlement, 'ram:InvoiceCurrencyCode');

    return {
      currency,
      header: this.parseHeader(sections),
      seller: this.parseSeller(
        this.child(sections.agreement, 'ram:SellerTradeParty'),
      ),
      buyer: this.parseParty(
        this.child(sections.agreement, 'ram:BuyerTradeParty'),
      ),
      payee: this.parseParty(
        this.child(sections.settlement, 'ram:PayeeTradeParty'),
      ),
      delivery: this.parseDelivery(sections.delivery),
      lines: sections.lineItems.map((item) => this.parseLine(item)),
      payment: this.parsePayment(sections.settlement),
      totals: this.parseTotals(sections.settlement, currency),
      notes: this.texts(
        sections.exchangedDocument,
        'ram:IncludedNote/ram:Content',
      ),
      documents: this.parseDocuments(sections.agreement),
    };
  }

  parseHeader({ exchangedDocument, agreement, delivery, settlement }) {
    /** @type {string} */
    const typeCode = this.text(exchangedDocument, 'ram:TypeCode');

    return {
      isCreditNote: CREDIT_NOTE_TYPE_CODES.includes(typeCode),
      typeCode,
      number: this.text(exchangedDocument, 'ram:ID'),
      issueDate: this.date(exchangedDocument, 'ram:IssueDateTime'),
      dueDate: this.date(
        settlement,
        'ram:SpecifiedTradePaymentTerms/ram:DueDateDateTime',
      ),
      period: this.parsePeriod(settlement),
      buyerReference: this.text(agreement, 'ram:BuyerReference'),
      orderReference: this.referencedId(
        agreement,
        'ram:BuyerOrderReferencedDocument',
      ),
      contractReference: this.referencedId(
        agreement,
        'ram:ContractReferencedDocument',
      ),
      projectReference: this.text(
        agreement,
        'ram:SpecifiedProcuringProject/ram:ID',
      ),
      despatchReference: this.referencedId(
        delivery,
        'ram:DespatchAdviceReferencedDocument',
      ),
      previousInvoices: this.texts(
        settlement,
        'ram:InvoiceReferencedDocument/ram:IssuerAssignedID',
      ),
    };
  }

  referencedId(parent, documentPath) {
    return this.text(parent, `${documentPath}/ram:IssuerAssignedID`);
  }

  parseParty(party) {
    if (!party) return null;

    return {
      name: this.text(party, 'ram:Name'),
      tradingName: this.text(
        party,
        'ram:SpecifiedLegalOrganization/ram:TradingBusinessName',
      ),
      address: this.parseAddress(this.child(party, 'ram:PostalTradeAddress')),
      vatId: this.findTaxId(party, 'VA'),
      taxNumber: this.findTaxId(party, 'FC'),
      ...this.parseContact(this.child(party, 'ram:DefinedTradeContact')),
    };
  }

  parseSeller(party) {
    if (!party) return null;

    return {
      ...this.parseParty(party),
      registrationId: this.text(party, 'ram:SpecifiedLegalOrganization/ram:ID'),
      legalInformation: this.text(party, 'ram:Description'),
    };
  }

  parseContact(contact) {
    return {
      contact:
        this.text(contact, 'ram:PersonName') ||
        this.text(contact, 'ram:DepartmentName'),
      phone: this.text(
        contact,
        'ram:TelephoneUniversalCommunication/ram:CompleteNumber',
      ),
      email: this.text(contact, 'ram:EmailURIUniversalCommunication/ram:URIID'),
    };
  }

  parseAddress(address) {
    if (!address) return [];

    return [
      this.text(address, 'ram:LineOne'),
      this.text(address, 'ram:LineTwo'),
      this.text(address, 'ram:LineThree'),
      [
        this.text(address, 'ram:PostcodeCode'),
        this.text(address, 'ram:CityName'),
      ]
        .join(' ')
        .trim(),
      this.text(address, 'ram:CountryID'),
    ].filter(Boolean);
  }

  findTaxId(party, schemeId) {
    /** @type {Element|undefined} */
    const taxId = this.children(
      party,
      'ram:SpecifiedTaxRegistration/ram:ID',
    ).find((id) => id.getAttribute('schemeID') === schemeId);

    return taxId?.textContent.trim() ?? '';
  }

  parseDelivery(delivery) {
    /** @type {Element|undefined} */
    const shipTo = this.child(delivery, 'ram:ShipToTradeParty');
    /** @type {string} */
    const date = this.date(
      delivery,
      'ram:ActualDeliverySupplyChainEvent/ram:OccurrenceDateTime',
    );
    if (!shipTo && !date) return null;

    return {
      name: this.text(shipTo, 'ram:Name'),
      date,
      address: this.parseAddress(this.child(shipTo, 'ram:PostalTradeAddress')),
    };
  }

  parseLine(item) {
    /** @type {Element|undefined} */
    const agreement = this.child(item, 'ram:SpecifiedLineTradeAgreement');
    /** @type {Element|undefined} */
    const settlement = this.child(item, 'ram:SpecifiedLineTradeSettlement');
    /** @type {Element|undefined} */
    const quantity = this.child(
      item,
      'ram:SpecifiedLineTradeDelivery/ram:BilledQuantity',
    );

    return {
      depth: 0,
      id: this.text(item, 'ram:AssociatedDocumentLineDocument/ram:LineID'),
      quantity: quantity?.textContent.trim() ?? '',
      unitCode: quantity?.getAttribute('unitCode') ?? '',
      amount: this.text(
        settlement,
        'ram:SpecifiedTradeSettlementLineMonetarySummation/ram:LineTotalAmount',
      ),
      price: this.text(
        agreement,
        'ram:NetPriceProductTradePrice/ram:ChargeAmount',
      ),
      baseQuantity: this.text(
        agreement,
        'ram:NetPriceProductTradePrice/ram:BasisQuantity',
      ),
      period: this.parsePeriod(settlement),
      notes: this.texts(
        item,
        'ram:AssociatedDocumentLineDocument/ram:IncludedNote/ram:Content',
      ),
      allowances: this.parseAllowances(settlement),
      vatRate: this.text(
        settlement,
        'ram:ApplicableTradeTax/ram:RateApplicablePercent',
      ),
      vatCategory: this.text(
        settlement,
        'ram:ApplicableTradeTax/ram:CategoryCode',
      ),
      ...this.parseProduct(this.child(item, 'ram:SpecifiedTradeProduct')),
    };
  }

  parseProduct(product) {
    return {
      name: this.text(product, 'ram:Name'),
      description: this.text(product, 'ram:Description'),
      sellerItemId: this.text(product, 'ram:SellerAssignedID'),
      buyerItemId: this.text(product, 'ram:BuyerAssignedID'),
      originCountry: this.text(product, 'ram:OriginTradeCountry/ram:ID'),
      classification: this.text(
        product,
        'ram:DesignatedProductClassification/ram:ClassCode',
      ),
      properties: this.children(
        product,
        'ram:ApplicableProductCharacteristic',
      ).map((property) => ({
        name: this.text(property, 'ram:Description'),
        value: this.text(property, 'ram:Value'),
      })),
    };
  }

  parsePeriod(parent) {
    return {
      start: this.date(parent, 'ram:BillingSpecifiedPeriod/ram:StartDateTime'),
      end: this.date(parent, 'ram:BillingSpecifiedPeriod/ram:EndDateTime'),
    };
  }

  parseAllowances(parent) {
    return this.children(parent, 'ram:SpecifiedTradeAllowanceCharge').map(
      (allowance) => ({
        isCharge: ['true', '1'].includes(
          this.text(allowance, 'ram:ChargeIndicator/udt:Indicator'),
        ),
        reason: this.text(allowance, 'ram:Reason'),
        amount: this.text(allowance, 'ram:ActualAmount'),
      }),
    );
  }

  parsePayment(settlement) {
    return {
      means: this.children(
        settlement,
        'ram:SpecifiedTradeSettlementPaymentMeans',
      ).map((means) => this.parsePaymentMeans(means, settlement)),
      terms: this.texts(
        settlement,
        'ram:SpecifiedTradePaymentTerms/ram:Description',
      ),
    };
  }

  // Payment reference and mandate belong to the settlement in CII and apply to every means.
  parsePaymentMeans(means, settlement) {
    return {
      code: this.text(means, 'ram:TypeCode'),
      text: this.text(means, 'ram:Information'),
      reference: this.text(settlement, 'ram:PaymentReference'),
      account:
        this.text(means, 'ram:PayeePartyCreditorFinancialAccount/ram:IBANID') ||
        this.text(
          means,
          'ram:PayeePartyCreditorFinancialAccount/ram:ProprietaryID',
        ),
      accountHolder: this.text(
        means,
        'ram:PayeePartyCreditorFinancialAccount/ram:AccountName',
      ),
      bic: this.text(
        means,
        'ram:PayeeSpecifiedCreditorFinancialInstitution/ram:BICID',
      ),
      cardNumber: this.text(
        means,
        'ram:ApplicableTradeSettlementFinancialCard/ram:ID',
      ),
      mandate: this.text(
        settlement,
        'ram:SpecifiedTradePaymentTerms/ram:DirectDebitMandateID',
      ),
      debitedAccount: this.text(
        means,
        'ram:PayerPartyDebtorFinancialAccount/ram:IBANID',
      ),
    };
  }

  parseTotals(settlement, currency) {
    /** @type {Element|undefined} */
    const summation = this.child(
      settlement,
      'ram:SpecifiedTradeSettlementHeaderMonetarySummation',
    );

    return {
      lineTotal: this.text(summation, 'ram:LineTotalAmount'),
      allowances: this.text(summation, 'ram:AllowanceTotalAmount'),
      charges: this.text(summation, 'ram:ChargeTotalAmount'),
      net: this.text(summation, 'ram:TaxBasisTotalAmount'),
      tax: this.findTaxTotal(summation, currency),
      gross: this.text(summation, 'ram:GrandTotalAmount'),
      prepaid: this.text(summation, 'ram:TotalPrepaidAmount'),
      rounding: this.text(summation, 'ram:RoundingAmount'),
      payable: this.text(summation, 'ram:DuePayableAmount'),
      allowanceDetails: this.parseAllowances(settlement),
      taxDetails: this.parseTaxDetails(settlement),
      thirdPartyPayments: [],
    };
  }

  findTaxTotal(summation, currency) {
    // A second TaxTotalAmount may state the tax in the accounting currency, so match the document currency.
    /** @type {Element|undefined} */
    const taxTotal = this.children(summation, 'ram:TaxTotalAmount').find(
      (amount) => amount.getAttribute('currencyID') === currency,
    );

    return taxTotal?.textContent.trim() ?? '';
  }

  parseTaxDetails(settlement) {
    return this.children(settlement, 'ram:ApplicableTradeTax').map((tax) => ({
      base: this.text(tax, 'ram:BasisAmount'),
      amount: this.text(tax, 'ram:CalculatedAmount'),
      rate: this.text(tax, 'ram:RateApplicablePercent'),
      category: this.text(tax, 'ram:CategoryCode'),
      exemptionReason: this.text(tax, 'ram:ExemptionReason'),
      exemptionReasonCode: this.text(tax, 'ram:ExemptionReasonCode'),
    }));
  }

  // Tender references (type 50) are not supporting documents; UBL keeps them elsewhere as well.
  parseDocuments(agreement) {
    return this.children(agreement, 'ram:AdditionalReferencedDocument')
      .filter(
        (reference) =>
          this.text(reference, 'ram:TypeCode') !== TENDER_DOCUMENT_TYPE,
      )
      .map((reference) => ({
        id: this.text(reference, 'ram:IssuerAssignedID'),
        description: this.text(reference, 'ram:Name'),
      }));
  }

  // Format 102 (YYYYMMDD) becomes YYYY-MM-DD, the form the UBL parser delivers.
  date(parent, path) {
    /** @type {string} */
    const value = this.text(parent, `${path}/udt:DateTimeString`);
    /** @type {RegExpMatchArray|null} */
    const match = value.match(DATE_102_PATTERN);

    return match ? `${match[1]}-${match[2]}-${match[3]}` : value;
  }
}
