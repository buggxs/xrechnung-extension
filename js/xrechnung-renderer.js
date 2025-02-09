class XRechnungRenderer {
    constructor(darkMode = false) {
        this.darkMode = darkMode;
    }

    render(invoiceData) {
        const theme = this.darkMode ? 'dark' : 'light';
        
        return `
            <div class="invoice-viewer ${theme}">
                <div class="header">
                    <div class="header-content">
                        <h1>Rechnung ${invoiceData.invoice.number}</h1>
                        <div class="date-info">
                            <p>Datum: ${this.formatDate(invoiceData.invoice.date)}</p>
                            <p>Fällig am: ${this.formatDate(invoiceData.invoice.dueDate)}</p>
                        </div>
                        ${this.renderReferences(invoiceData.invoice)}
                    </div>
                    <button class="download-btn">
                        <i class="fas fa-download"></i> Download Original XML
                    </button>
                </div>

                <div class="parties">
                    <div class="seller">
                        <h2>Verkäufer</h2>
                        ${this.renderParty(invoiceData.seller)}
                    </div>
                    <div class="buyer">
                        <h2>Käufer</h2>
                        ${this.renderParty(invoiceData.buyer)}
                    </div>
                </div>

                ${this.renderDeliveryInfo(invoiceData.invoice.delivery)}

                <div class="items">
                    <h2>Positionen</h2>
                    ${this.renderLineItems(invoiceData.invoice.items, invoiceData.invoice.currency)}
                </div>

                <div class="payment">
                    <h2>Zahlungsinformationen</h2>
                    ${this.renderPayment(invoiceData.payment)}
                </div>

                ${this.renderTotals(invoiceData.invoice.items, invoiceData.invoice.currency)}
            </div>
        `;
    }

    renderReferences(invoice) {
        const refs = [];
        if (invoice.orderReference) refs.push(`Bestellreferenz: ${invoice.orderReference}`);
        if (invoice.contractReference) refs.push(`Vertragsreferenz: ${invoice.contractReference}`);
        if (invoice.projectReference) refs.push(`Projektreferenz: ${invoice.projectReference}`);

        return refs.length ? `
            <div class="references">
                ${refs.map(ref => `<p>${ref}</p>`).join('')}
            </div>
        ` : '';
    }

    renderParty(party) {
        if (!party) return '<p>Keine Informationen verfügbar</p>';
        
        return `
            <div class="party-info">
                <p class="name">${party.name}</p>
                <p>${party.address}</p>
                <p>${party.postalCode} ${party.city}</p>
                <p>USt-IdNr: ${party.taxId}</p>
                <p>${party.email}</p>
                ${party.leitwegId ? `<p>Leitweg-ID: ${party.leitwegId}</p>` : ''}
            </div>
        `;
    }

    renderDeliveryInfo(delivery) {
        if (!delivery) return '';

        return `
            <div class="delivery-info">
                <h2>Lieferinformationen</h2>
                <div class="delivery-details">
                    ${delivery.name ? `<p><strong>Empfänger:</strong> ${delivery.name}</p>` : ''}
                    ${delivery.address ? `<p><strong>Adresse:</strong> ${delivery.address}</p>` : ''}
                    ${delivery.postalCode && delivery.city ? 
                        `<p><strong>Ort:</strong> ${delivery.postalCode} ${delivery.city}</p>` : ''}
                    ${delivery.periodStart ? `
                        <p><strong>Lieferzeitraum:</strong> ${this.formatDate(delivery.periodStart)} 
                        ${delivery.periodEnd ? `- ${this.formatDate(delivery.periodEnd)}` : ''}</p>
                    ` : ''}
                    ${delivery.dispatchAdviceReference ? 
                        `<p><strong>Lieferschein-Nr.:</strong> ${delivery.dispatchAdviceReference}</p>` : ''}
                    ${delivery.previousInvoiceReference ? 
                        `<p><strong>Vorherige Rechnung:</strong> ${delivery.previousInvoiceReference}</p>` : ''}
                </div>
            </div>
        `;
    }

    renderLineItems(items, currency) {
        if (!items || !items.length) return '<p>Keine Positionen vorhanden</p>';

        const rows = items.map(item => `
            <tr>
                <td>
                    <div class="item-description">
                        ${item.description}
                        ${this.renderItemDetails(item.itemDetails)}
                    </div>
                </td>
                <td>${item.quantity} ${this.formatUnitCode(item.unitCode)}</td>
                <td>${this.formatCurrency(item.unitPrice, currency)}</td>
                <td>${item.vatRate}% (${this.formatVatCategory(item.vatCategory)})</td>
                <td>${this.formatCurrency(item.quantity * item.unitPrice, currency)}</td>
            </tr>
        `).join('');

        return `
            <table>
                <thead>
                    <tr>
                        <th>Beschreibung</th>
                        <th>Menge</th>
                        <th>Einzelpreis</th>
                        <th>MwSt</th>
                        <th>Gesamt</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
        `;
    }

    renderItemDetails(details) {
        if (!details) return '';

        const detailsArray = [];

        if (details.originCountry) {
            detailsArray.push(`Ursprungsland: ${details.originCountry}`);
        }

        if (details.classificationCode) {
            detailsArray.push(`Klassifizierung: ${details.classificationCode} (${details.classificationScheme || 'Unbekannt'})`);
        }

        if (details.sellerItemId) {
            detailsArray.push(`Verkäufer-Art.-Nr.: ${details.sellerItemId}`);
        }

        if (details.buyerItemId) {
            detailsArray.push(`Käufer-Art.-Nr.: ${details.buyerItemId}`);
        }

        if (details.dimension) {
            const dim = details.dimension;
            if (dim.length || dim.width || dim.height) {
                const unit = this.formatDimensionUnit(dim.unit);
                detailsArray.push(`Maße: ${dim.length || '-'}x${dim.width || '-'}x${dim.height || '-'} ${unit}`);
            }
        }

        if (details.packageQuantity) {
            detailsArray.push(`Verpackung: ${details.packageQuantity} ${this.formatPackageType(details.packageType)}`);
        }

        return detailsArray.length ? `
            <div class="item-details">
                ${detailsArray.map(detail => `<small>${detail}</small>`).join('<br>')}
            </div>
        ` : '';
    }

    renderPayment(payment) {
        if (!payment) return '<p>Keine Zahlungsinformationen verfügbar</p>';
        
        return `
            <div class="payment-info">
                <div class="basic-payment-info">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="bank-details p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <h3 class="text-lg font-semibold mb-2">Bankverbindung</h3>
                            <p><strong>Bank:</strong> ${payment.bankName || 'Nicht angegeben'}</p>
                            <p><strong>IBAN:</strong> ${payment.iban || 'Nicht angegeben'}</p>
                            <p><strong>BIC:</strong> ${payment.bic || 'Nicht angegeben'}</p>
                        </div>
                        
                        <div class="payment-terms p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <h3 class="text-lg font-semibold mb-2">Zahlungsbedingungen</h3>
                            <p>${payment.terms?.cleanNote || 'Nicht angegeben'}</p>
                            ${payment.terms?.skonto ? `
                                <div class="skonto-info mt-2 p-2 bg-blue-50 dark:bg-blue-900 rounded">
                                    <p><strong>Skonto:</strong> ${payment.terms.skonto.percentage}% bei Zahlung innerhalb von ${payment.terms.skonto.daysValid} Tagen</p>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>

                ${this.renderAdditionalPaymentDetails(payment.additionalDetails)}

                ${payment.notes ? `
                    <div class="payment-notes">
                        <h3>Zusätzliche Informationen</h3>
                        <p>${payment.notes}</p>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderAdditionalPaymentDetails(details) {
        if (!details) return '';

        return `
            <div class="additional-payment-details">
                ${details.earlyPaymentDiscount ? `
                    <div class="early-payment">
                        <h3>Skonto</h3>
                        <p>${details.earlyPaymentDiscount.percentage}% bei Zahlung innerhalb von 
                           ${details.earlyPaymentDiscount.daysValid} Tagen</p>
                    </div>
                ` : ''}

                ${details.vatExemptionReason ? `
                    <div class="vat-exemption">
                        <h3>Grund für Umsatzsteuerbefreiung</h3>
                        <p>${details.vatExemptionReason}</p>
                    </div>
                ` : ''}

                ${this.renderSupportingDocuments(details.supportingDocuments)}
            </div>
        `;
    }

    renderSupportingDocuments(documents) {
        if (!documents || !documents.length) return '';

        return `
            <div class="supporting-documents">
                <h3>Begleitdokumente</h3>
                <div class="documents-grid">
                    ${documents.map(doc => `
                        <div class="document">
                            <p><strong>${this.formatDocumentType(doc.type)}</strong></p>
                            <p>${doc.reference}</p>
                            ${doc.date ? `<p>Datum: ${this.formatDate(doc.date)}</p>` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderTotals(items, currency) {
        const totals = this.calculateTotals(items);

        return `
            <div class="totals">
                <h2>Rechnungssummen</h2>
                <div class="totals-grid">
                    <div class="total-row">
                        <span>Nettobetrag:</span>
                        <span>${this.formatCurrency(totals.net, currency)}</span>
                    </div>
                    <div class="total-row">
                        <span>Mehrwertsteuer:</span>
                        <span>${this.formatCurrency(totals.vat, currency)}</span>
                    </div>
                    <div class="total-row grand-total">
                        <span>Gesamtbetrag:</span>
                        <span>${this.formatCurrency(totals.gross, currency)}</span>
                    </div>
                </div>
            </div>
        `;
    }

    calculateTotals(items) {
        const totals = {
            net: 0,
            vat: 0,
            gross: 0
        };

        items.forEach(item => {
            const lineNet = item.quantity * item.unitPrice;
            const lineVat = lineNet * (item.vatRate / 100);
            
            totals.net += lineNet;
            totals.vat += lineVat;
        });

        totals.gross = totals.net + totals.vat;
        return totals;
    }

    formatDate(dateStr) {
        try {
            return new Date(dateStr).toLocaleDateString('de-DE');
        } catch {
            return dateStr;
        }
    }

    formatCurrency(amount, currency) {
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: currency || 'EUR'
        }).format(amount);
    }

    formatUnitCode(unitCode) {
        const unitCodes = {
            'H87': 'Stück',
            'EA': 'Stück',
            'KG': 'kg',
            'KGM': 'kg',
            'GRM': 'g',
            'MTR': 'm',
            'CMT': 'cm',
            'MMT': 'mm',
            'LTR': 'l',
            'MLT': 'ml',
            'DAY': 'Tag(e)',
            'MON': 'Monat(e)',
            'WEE': 'Woche(n)',
            'HUR': 'Std.',
            'MIN': 'Min.',
            'SEC': 'Sek.',
            'DZN': 'Dutzend',
            'TNE': 't',
            'PK': 'Pkg.',
            'CT': 'Karton',
            'BX': 'Box',
            'PR': 'Paar',
            'SET': 'Set'
        };
        return unitCodes[unitCode] || unitCode;
    }

    formatDimensionUnit(unit) {
        const dimensionUnits = {
            'MMT': 'mm',
            'CMT': 'cm',
            'MTR': 'm'
        };
        return dimensionUnits[unit] || unit;
    }

    formatVatCategory(category) {
        const categories = {
            'S': 'Standard',
            'Z': 'Nullsatz',
            'E': 'Befreit',
            'AE': 'Reverse Charge',
            'O': 'Nicht steuerbar',
            'IC': 'Innergemeinschaftlich',
            'G': 'Export'
        };
        return categories[category] || category;
    }

    formatPackageType(type) {
        const packageTypes = {
            'CT': 'Karton',
            'BX': 'Box',
            'PK': 'Paket'
        };
        return packageTypes[type] || type;
    }

    formatDocumentType(type) {
        const documentTypes = {
            'CONTRACT': 'Vertrag',
            'DELIVERY': 'Lieferschein',
            'ORDER': 'Bestellung',
            'OTHER': 'Sonstiges'
        };
        return documentTypes[type] || type;
    }
}

  

function getStyles(darkMode) {
  return `
      body {
          margin: 0;
          padding: 20px;
          font-family: system-ui, -apple-system, sans-serif;
          background: ${darkMode ? '#121212' : '#f5f5f5'};
          color: ${darkMode ? '#e4e4e7' : '#18181b'};
      }

      .invoice-viewer {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
          border-radius: 8px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          ${darkMode ? `
              background: #1a1a1a;
              color: #e4e4e7;
          ` : `
              background: #ffffff;
              color: #18181b;
          `}
      }

      /* Header Styles */
      .header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid ${darkMode ? '#333' : '#e5e7eb'};
      }

      .header h1 {
          font-size: 1.875rem;
          font-weight: 700;
          margin: 0 0 1rem 0;
          color: ${darkMode ? '#e4e4e7' : '#111827'};
      }

      .date-info {
          font-size: 0.875rem;
          color: ${darkMode ? '#a1a1aa' : '#4b5563'};
      }

      .references {
          margin-top: 1rem;
          padding: 0.75rem;
          background: ${darkMode ? '#27272a' : '#f9fafb'};
          border-radius: 6px;
          font-size: 0.875rem;
      }

      .download-btn {
          padding: 0.75rem 1rem;
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.875rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: background-color 0.2s;
      }

      .download-btn:hover {
          background: #1d4ed8;
      }

      /* Parties Grid */
      .parties {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
          margin-bottom: 2rem;
      }

      .party-info {
          padding: 1.5rem;
          background: ${darkMode ? '#27272a' : '#f9fafb'};
          border-radius: 8px;
          border: 1px solid ${darkMode ? '#404040' : '#e5e7eb'};
      }

      .party-info .name {
          font-weight: 600;
          font-size: 1.125rem;
          margin-bottom: 1rem;
          color: ${darkMode ? '#e4e4e7' : '#111827'};
      }

      /* Delivery Info */
      .delivery-info {
          margin-bottom: 2rem;
          padding: 1.5rem;
          background: ${darkMode ? '#27272a' : '#f9fafb'};
          border-radius: 8px;
          border: 1px solid ${darkMode ? '#404040' : '#e5e7eb'};
      }

      .delivery-details {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1rem;
      }

      /* Items Table */
      table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          margin: 1.5rem 0;
          border-radius: 8px;
          overflow: hidden;
      }

      th, td {
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid ${darkMode ? '#404040' : '#e5e7eb'};
      }

      th {
          background: ${darkMode ? '#27272a' : '#f9fafb'};
          font-weight: 600;
          font-size: 0.875rem;
          color: ${darkMode ? '#e4e4e7' : '#4b5563'};
      }

      td {
          font-size: 0.875rem;
      }

      .item-description {
          max-width: 400px;
      }

      .item-details {
          margin-top: 0.5rem;
          font-size: 0.75rem;
          color: ${darkMode ? '#a1a1aa' : '#6b7280'};
      }

      /* Payment Info */
      .payment-info {
          margin-top: 2rem;
          padding: 1.5rem;
          background: ${darkMode ? '#27272a' : '#f9fafb'};
          border-radius: 8px;
          border: 1px solid ${darkMode ? '#404040' : '#e5e7eb'};
      }

      .basic-payment-info {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
      }

      .additional-payment-details {
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid ${darkMode ? '#404040' : '#e5e7eb'};
      }

      .early-payment {
          background: ${darkMode ? '#1f2937' : '#f3f4f6'};
          padding: 1rem;
          border-radius: 6px;
          margin-bottom: 1rem;
      }

      .documents-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
      }

      .document {
          background: ${darkMode ? '#1f2937' : '#f3f4f6'};
          padding: 1rem;
          border-radius: 6px;
          font-size: 0.875rem;
      }

      /* Totals Section */
      .totals {
          margin-top: 2rem;
          padding: 1.5rem;
          background: ${darkMode ? '#27272a' : '#f9fafb'};
          border-radius: 8px;
          border: 1px solid ${darkMode ? '#404040' : '#e5e7eb'};
      }

      .totals-grid {
          margin-left: auto;
          width: 100%;
          max-width: 400px;
      }

      .total-row {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-bottom: 1px solid ${darkMode ? '#404040' : '#e5e7eb'};
      }

      .grand-total {
          font-weight: 700;
          font-size: 1.125rem;
          color: ${darkMode ? '#e4e4e7' : '#111827'};
          border-bottom: none;
          margin-top: 0.5rem;
      }

      /* Headings */
      h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0 0 1rem 0;
          color: ${darkMode ? '#e4e4e7' : '#111827'};
      }

      h3 {
          font-size: 1rem;
          font-weight: 600;
          margin: 1rem 0 0.5rem 0;
          color: ${darkMode ? '#e4e4e7' : '#111827'};
      }

      /* Responsive Design */
      @media (max-width: 768px) {
          .parties {
              grid-template-columns: 1fr;
          }

          .header {
              flex-direction: column;
          }

          .download-btn {
              margin-top: 1rem;
              width: 100%;
              justify-content: center;
          }

          .totals-grid {
              max-width: 100%;
          }
      }

      /* Print Styles */
      @media print {
          body {
              background: white;
              padding: 0;
          }

          .invoice-viewer {
              max-width: none;
              padding: 1rem;
              box-shadow: none;
          }

          .download-btn {
              display: none;
          }
      }
  `;
}