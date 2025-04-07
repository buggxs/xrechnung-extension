class XRechnungParser {
    parseXRechnung(xmlString) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
        
        return {
            seller: this.extractPartyInfo(xmlDoc, 'AccountingSupplierParty'),
            buyer: this.extractPartyInfo(xmlDoc, 'AccountingCustomerParty'),
            invoice: {
                number: this.getElementText(xmlDoc, 'cbc:ID'),
                date: this.getElementText(xmlDoc, 'cbc:IssueDate'),
                dueDate: this.getElementText(xmlDoc, 'cbc:DueDate'),
                currency: this.getElementText(xmlDoc, 'cbc:DocumentCurrencyCode'),
                orderReference: this.getElementText(xmlDoc, 'cac:OrderReference/cbc:ID'),
                contractReference: this.getElementText(xmlDoc, 'cac:ContractDocumentReference/cbc:ID'),
                projectReference: this.getElementText(xmlDoc, 'cac:ProjectReference/cbc:ID'),
                items: this.extractLineItems(xmlDoc),
                delivery: this.extractDeliveryInfo(xmlDoc)
            },
            payment: this.extractPaymentInfo(xmlDoc)
        };
    }

    getElementText(element, tagName) {
        // Prüfen ob element existiert
        if (!element) return '';
        
        // Namespace-bewusster Zugriff bei Pfaden mit "/"-Notation
        if (tagName.includes('/')) {
            const parts = tagName.split('/');
            let currentElement = element;
            
            for (const part of parts) {
                if (!currentElement) return '';
                const elements = currentElement.getElementsByTagName(part);
                if (!elements || elements.length === 0) return '';
                currentElement = elements[0];
            }
            
            return currentElement ? (currentElement.textContent || '').trim() : '';
        }
        
        // Direkter Zugriff für einfache Tags
        const foundElement = element.getElementsByTagName(tagName)[0];
        return foundElement ? (foundElement.textContent || '').trim() : '';
    }

    extractPartyInfo(doc, partyType) {
        const partyNode = doc?.getElementsByTagName(`cac:${partyType}`)?.[0];
        if (!partyNode) return {};  // Leeres Objekt statt null zurückgeben
    
        const partyElement = partyNode?.getElementsByTagName('cac:Party')?.[0];
        if (!partyElement) return {};
    
        const postalAddress = partyElement?.getElementsByTagName('cac:PostalAddress')?.[0] || {};
    
        return {
            name: this.getElementText(partyElement, 'cbc:Name') || '',
            taxId: this.getElementText(partyElement, 'cbc:CompanyID') || '',
            address: this.getElementText(postalAddress, 'cbc:StreetName') || '',
            city: this.getElementText(postalAddress, 'cbc:CityName') || '',
            postalCode: this.getElementText(postalAddress, 'cbc:PostalZone') || '',
            email: this.getElementText(partyElement, 'cbc:ElectronicMail') || '',
            leitwegId: this.getElementText(partyElement, 'cbc:EndpointID') || ''
        };
    }

    extractLineItems(doc) {
        const items = [];
        const lines = doc.getElementsByTagName('cac:InvoiceLine');

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const item = line.getElementsByTagName('cac:Item')[0];
            const price = line.getElementsByTagName('cac:Price')[0];
            const quantity = line.getElementsByTagName('cbc:InvoicedQuantity')[0];

            // Erweiterte Artikeldetails
            const itemDetails = this.extractItemDetails(item);

            const lineItem = {
                description: this.getElementText(item, 'cbc:Description'),
                quantity: parseFloat(quantity?.textContent || '0'),
                unitCode: quantity?.getAttribute('unitCode') || 'H87',
                unitPrice: parseFloat(this.getElementText(price, 'cbc:PriceAmount')) || 0,
                vatRate: this.extractVatRate(item),
                vatCategory: this.extractVatCategory(item),
                itemDetails: itemDetails
            };

            items.push(lineItem);
        }

        return items;
    }

    extractItemDetails(item) {
        if (!item) return null;

        // Ursprungsland
        const originCountry = item.getElementsByTagName('cac:OriginCountry')[0];
        
        // Klassifizierung
        const classification = item.getElementsByTagName('cac:CommodityClassification')[0];
        
        // Dimensionen
        const dimensions = this.extractDimensions(item);

        // Verpackungsinformationen
        const packaging = this.extractPackaging(item);

        return {
            originCountry: originCountry ? this.getElementText(originCountry, 'cbc:IdentificationCode') : null,
            classificationCode: classification ? this.getElementText(classification, 'cbc:ItemClassificationCode') : null,
            classificationScheme: classification?.getElementsByTagName('cbc:ItemClassificationCode')[0]?.getAttribute('listID') || null,
            sellerItemId: this.getElementText(item, 'cac:SellersItemIdentification/cbc:ID'),
            buyerItemId: this.getElementText(item, 'cac:BuyersItemIdentification/cbc:ID'),
            ...dimensions,
            ...packaging
        };
    }

    extractDimensions(item) {
        const dimensions = item.getElementsByTagName('cac:Dimension');
        if (dimensions.length === 0) return {};

        const result = {
            dimension: {
                unit: null
            }
        };

        Array.from(dimensions).forEach(dim => {
            const attributeId = this.getElementText(dim, 'cbc:AttributeID').toLowerCase();
            const measure = dim.getElementsByTagName('cbc:Measure')[0];
            if (measure) {
                const value = parseFloat(measure.textContent || '0');
                const unit = measure.getAttribute('unitCode') || '';
                result.dimension[attributeId] = value;
                result.dimension.unit = unit;
            }
        });

        return result;
    }

    extractPackaging(item) {
        const delivery = item.getElementsByTagName('cac:Delivery')[0];
        if (!delivery) return {};

        const quantity = delivery.getElementsByTagName('cbc:Quantity')[0];
        return {
            packageQuantity: quantity ? parseFloat(quantity.textContent || '0') : null,
            packageType: quantity?.getAttribute('unitCode') || null
        };
    }

    extractDeliveryInfo(doc) {
        const delivery = doc.getElementsByTagName('cac:Delivery')[0];
        if (!delivery) return null;

        const address = delivery.getElementsByTagName('cac:DeliveryLocation')[0]?.getElementsByTagName('cac:Address')[0];
        
        return {
            name: this.getElementText(delivery, 'cac:DeliveryParty/cac:PartyName/cbc:Name'),
            address: address ? this.getElementText(address, 'cbc:StreetName') : null,
            city: address ? this.getElementText(address, 'cbc:CityName') : null,
            postalCode: address ? this.getElementText(address, 'cbc:PostalZone') : null,
            periodStart: this.getElementText(delivery, 'cac:RequestedDeliveryPeriod/cbc:StartDate'),
            periodEnd: this.getElementText(delivery, 'cac:RequestedDeliveryPeriod/cbc:EndDate'),
            dispatchAdviceReference: this.getElementText(doc, 'cac:DespatchDocumentReference/cbc:ID'),
            previousInvoiceReference: this.getElementText(doc, 'cac:BillingReference/cac:InvoiceDocumentReference/cbc:ID')
        };
    }

    extractPaymentInfo(doc) {
        const paymentMeans = doc.getElementsByTagName('cac:PaymentMeans')[0];
        if (!paymentMeans) return null;

        const paymentTerms = doc.getElementsByTagName('cac:PaymentTerms')[0];
        const earlyPaymentTerms = this.extractEarlyPaymentTerms(paymentTerms);

        // PayeeFinancialAccount enthält die eigentlichen Bankinformationen
        const financialAccount = paymentMeans.getElementsByTagName('cac:PayeeFinancialAccount')[0];
        const financialInstitution = financialAccount ? 
            financialAccount.getElementsByTagName('cac:FinancialInstitutionBranch')[0] : null;

        return {
            terms: this.getElementText(paymentTerms, 'cbc:Note'),
            bankName: this.getElementText(financialInstitution, 'cbc:Name') || 
                     this.getElementText(paymentMeans, 'cbc:PaymentMeansCode'), // Fallback
            iban: this.getElementText(financialAccount, 'cbc:ID'),
            bic: this.getElementText(financialInstitution, 'cbc:ID'),
            notes: this.getElementText(doc, 'cbc:Note'),
            additionalDetails: {
                earlyPaymentDiscount: earlyPaymentTerms,
                vatExemptionReason: this.getElementText(doc, 'cac:TaxTotal/cac:TaxSubtotal/cac:TaxCategory/cbc:TaxExemptionReason'),
                supportingDocuments: this.extractSupportingDocuments(doc)
            }
        };
    }

    extractEarlyPaymentTerms(paymentTerms) {
        if (!paymentTerms) return null;

        const note = this.getElementText(paymentTerms, 'cbc:Note');
        const skontoMatch = note.match(/#SKONTO#TAGE=(\d+)#PROZENT=(\d+\.?\d*)#/);
        
        if (skontoMatch) {
            return {
                daysValid: parseInt(skontoMatch[1]),
                percentage: parseFloat(skontoMatch[2])
            };
        }

        return null;
    }

    extractSupportingDocuments(doc) {
        const documents = doc.getElementsByTagName('cac:AdditionalDocumentReference');
        if (documents.length === 0) return [];

        return Array.from(documents).map(doc => ({
            type: this.getElementText(doc, 'cbc:DocumentTypeCode'),
            reference: this.getElementText(doc, 'cbc:ID'),
            date: this.getElementText(doc, 'cbc:IssueDate')
        }));
    }

    extractVatRate(item) {
        const taxCategory = item.getElementsByTagName('cac:ClassifiedTaxCategory')[0];
        return taxCategory ? parseFloat(this.getElementText(taxCategory, 'cbc:Percent')) || 0 : 0;
    }

    extractVatCategory(item) {
        const taxCategory = item.getElementsByTagName('cac:ClassifiedTaxCategory')[0];
        return taxCategory ? this.getElementText(taxCategory, 'cbc:ID') || 'S' : 'S';
    }
}