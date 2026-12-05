import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadScripts } from './load-script.mjs';

const { XRechnungFormatter } = loadScripts(
  ['js/xrechnung-formatter.js'],
  ['XRechnungFormatter'],
);
const format = new XRechnungFormatter('EUR');

test('shows a known payment means code as text and adds a differing text from the invoice', () => {
  assert.equal(format.paymentMeans('58', ''), 'SEPA-Überweisung');
  assert.equal(
    format.paymentMeans('58', 'SEPA-Überweisung'),
    'SEPA-Überweisung',
  );
  assert.equal(
    format.paymentMeans('42', 'Bank transfer'),
    'Zahlung auf Bankkonto (Bank transfer)',
  );
});

test('shows an unknown payment means code as code', () => {
  assert.equal(format.paymentMeans('99', ''), 'Code 99');
});

test('explains an exemption reason given only as code, but prefers the text of the invoice', () => {
  assert.equal(
    format.exemptionReason('', 'VATEX-EU-132-1A'),
    'Steuerbefreiung nach Art. 132 Abs. 1 Buchst. a MwStSystRL (VATEX-EU-132-1A)',
  );
  assert.equal(
    format.exemptionReason('', 'VATEX-EU-AE'),
    'Steuerschuldnerschaft des Leistungsempfängers (VATEX-EU-AE)',
  );
  assert.equal(
    format.exemptionReason('Grund der Befreiung', 'VATEX-EU-132-1A'),
    'Grund der Befreiung',
  );
});

test('shows an unknown exemption reason code unchanged', () => {
  assert.equal(
    format.exemptionReason('', 'VATEX-FR-FRANCHISE'),
    'VATEX-FR-FRANCHISE',
  );
});
