import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DOMParser } from '@xmldom/xmldom';
import { loadScripts } from './load-script.mjs';

const { XRechnungParser, UnsupportedInvoiceError } = loadScripts(
  ['js/xrechnung-parser.js', 'js/xrechnung-cii-parser.js'],
  ['XRechnungParser', 'UnsupportedInvoiceError'],
  { DOMParser },
);
const invoiceXml = readFileSync(
  new URL('./fixtures/ubl-invoice.xml', import.meta.url),
  'utf8',
);

// The parser runs in its own vm realm; cloning lets deepEqual compare plain objects of this realm.
function parse(xml) {
  return structuredClone(new XRechnungParser().parse(xml));
}

test('parses header, parties, lines and totals of a UBL invoice as written in the XML', () => {
  const invoice = parse(invoiceXml);

  assert.equal(invoice.currency, 'EUR');
  assert.equal(invoice.header.number, 'RE-2026-0042');
  assert.equal(invoice.header.issueDate, '2026-03-15');
  assert.equal(invoice.header.dueDate, '2026-04-14');
  assert.equal(invoice.header.buyerReference, '04011000-12345-67');
  assert.equal(invoice.seller.name, 'Muster Werkstatt GmbH');
  assert.equal(invoice.seller.vatId, 'DE000000001');
  assert.deepEqual(invoice.seller.address, [
    'Beispielweg 1',
    '12345 Musterstadt',
    'DE',
  ]);
  assert.equal(invoice.buyer.name, 'Beispiel Behörde');
  assert.equal(invoice.payment.means[0].account, 'XX00TEST0000000000000000');
  assert.deepEqual(
    invoice.lines.map((line) => [
      line.name,
      line.quantity,
      line.unitCode,
      line.amount,
    ]),
    [
      ['Wartung Heizungsanlage', '2.5', 'HUR', '200.00'],
      ['Dichtungssatz', '1', 'H87', '50.00'],
    ],
  );
  assert.equal(invoice.totals.net, '250.00');
  assert.equal(invoice.totals.tax, '47.50');
  assert.equal(invoice.totals.payable, '297.50');
});

test('returns empty values instead of failing when optional data is missing', () => {
  const xml = invoiceXml.replace(/<cbc:DueDate>.*<\/cbc:DueDate>/, '');
  const invoice = parse(xml);

  assert.equal(invoice.header.dueDate, '');
  assert.equal(invoice.payee, null);
  assert.equal(invoice.delivery, null);
});

test('removes the subject code only from invoice notes that start with one', () => {
  const xml = invoiceXml.replace(
    '<cbc:Note>Vielen Dank für Ihren Auftrag.</cbc:Note>',
    `<cbc:Note>#AAC#Lieferung frei Haus</cbc:Note>
    <cbc:Note>Vielen Dank für Ihren Auftrag.</cbc:Note>
    <cbc:Note>#1 Priorität: siehe #ADU# im Anhang</cbc:Note>`,
  );

  assert.deepEqual(parse(xml).notes, [
    'Lieferung frei Haus',
    'Vielen Dank für Ihren Auftrag.',
    '#1 Priorität: siehe #ADU# im Anhang',
  ]);
});

test('rejects XML that is neither a UBL nor a CII invoice with an explanation', () => {
  const xml = '<order xmlns="urn:example:order"/>';

  assert.throws(
    () => parse(xml),
    (error) => {
      assert.ok(error instanceof UnsupportedInvoiceError);
      assert.match(error.message, /keine XRechnung im UBL- oder CII-Format/);
      return true;
    },
  );
});
