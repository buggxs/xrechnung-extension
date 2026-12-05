import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DOMParser } from '@xmldom/xmldom';
import { loadScripts } from './load-script.mjs';

const { XRechnungParser } = loadScripts(
  ['js/xrechnung-parser.js', 'js/xrechnung-cii-parser.js'],
  ['XRechnungParser'],
  { DOMParser },
);

// Expected values are read from the XML text of each KoSIT file (BG-22 and BG-23), not from the parser.
const FIXTURES = [
  {
    file: '01.01a-INVOICE_ubl.xml',
    totals: { net: '314.86', tax: '22.04', gross: '336.9', payable: '336.9' },
    taxDetails: [{ category: 'S', rate: '7', base: '314.86', amount: '22.04' }],
  },
  {
    file: '01.10a-INVOICE_ubl.xml',
    totals: { net: '2180', tax: '414.2', gross: '2594.2', payable: '2594.2' },
    taxDetails: [{ category: 'S', rate: '19', base: '2180', amount: '414.2' }],
  },
  {
    file: '01.20a-INVOICE_ubl.xml',
    totals: { net: '300.00', tax: '57.00', gross: '357.00', payable: '357.00' },
    taxDetails: [
      { category: 'S', rate: '19', base: '300.00', amount: '57.00' },
    ],
  },
  {
    file: '02.01a-INVOICE_ubl.xml',
    totals: {
      net: '10781.25',
      tax: '2048.44',
      gross: '12829.69',
      payable: '12829.69',
    },
    taxDetails: [
      { category: 'S', rate: '19', base: '10781.25', amount: '2048.44' },
      { category: 'E', rate: '0', base: '0', amount: '0' },
    ],
  },
  {
    file: '03.06a-INVOICE_ubl.xml',
    totals: {
      net: '1500.00',
      tax: '304.00',
      gross: '1804.00',
      payable: '1804.00',
    },
    taxDetails: [
      { category: 'S', rate: '19.00', base: '1600.00', amount: '304.00' },
      { category: 'Z', rate: '0.00', base: '-100.00', amount: '0.00' },
    ],
  },
  {
    file: '04.01a-INVOICE_ubl.xml',
    totals: {
      net: '12536.84',
      tax: '2382',
      gross: '14918.84',
      payable: '4918.84',
    },
    taxDetails: [
      { category: 'S', rate: '19', base: '12536.84', amount: '2382' },
    ],
  },
  {
    file: 'maxRechnung_creditnote.xml',
    totals: {
      net: '8100.00',
      tax: '510.00',
      gross: '8610.00',
      payable: '8320.00',
    },
    taxDetails: [
      { category: 'Z', rate: '0', base: '600.00', amount: '0' },
      { category: 'S', rate: '7', base: '10000.00', amount: '700.00' },
      { category: 'S', rate: '19', base: '-1000.00', amount: '-190.00' },
      { category: 'E', rate: '0', base: '-1500.00', amount: '0' },
    ],
  },
  {
    file: '01.01a-INVOICE_uncefact.xml',
    totals: { net: '314.86', tax: '22.04', gross: '336.9', payable: '336.9' },
    taxDetails: [{ category: 'S', rate: '7', base: '314.86', amount: '22.04' }],
  },
  {
    file: '02.01a-INVOICE_uncefact.xml',
    totals: {
      net: '10781.25',
      tax: '2048.44',
      gross: '12829.69',
      payable: '12829.69',
    },
    taxDetails: [
      { category: 'S', rate: '19', base: '10781.25', amount: '2048.44' },
      { category: 'E', rate: '0', base: '0', amount: '0' },
    ],
  },
];

function readFixture(file) {
  return readFileSync(
    new URL(`./fixtures/kosit/${file}`, import.meta.url),
    'utf8',
  );
}

// The parser runs in its own vm realm; cloning lets deepEqual compare plain objects of this realm.
function parseFixture(file) {
  return structuredClone(new XRechnungParser().parse(readFixture(file)));
}

function pickTotals(totals) {
  return {
    net: totals.net,
    tax: totals.tax,
    gross: totals.gross,
    payable: totals.payable,
  };
}

function pickTaxDetails(taxDetails) {
  return taxDetails.map(({ category, rate, base, amount }) => ({
    category,
    rate,
    base,
    amount,
  }));
}

for (const fixture of FIXTURES) {
  test(`KoSIT ${fixture.file}: totals and tax breakdown match the XML`, () => {
    const invoice = parseFixture(fixture.file);

    assert.deepEqual(pickTotals(invoice.totals), fixture.totals);
    assert.deepEqual(
      pickTaxDetails(invoice.totals.taxDetails),
      fixture.taxDetails,
    );
  });
}

test('KoSIT UBL credit note is recognized as a credit note', () => {
  const invoice = parseFixture('maxRechnung_creditnote.xml');

  assert.equal(invoice.header.isCreditNote, true);
  assert.equal(invoice.header.typeCode, '381');
});

for (const file of ['02.01a-INVOICE_ubl.xml', '02.01a-INVOICE_uncefact.xml']) {
  test(`KoSIT ${file}: reads an exemption reason given only as code`, () => {
    const exempt = parseFixture(file).totals.taxDetails[1];

    assert.equal(exempt.exemptionReason, '');
    assert.equal(exempt.exemptionReasonCode, 'VATEX-EU-132-1A');
  });
}

for (const file of ['01.01a-INVOICE_ubl.xml', '01.01a-INVOICE_uncefact.xml']) {
  test(`KoSIT ${file}: reads register number and legal information of the seller`, () => {
    const seller = parseFixture(file).seller;

    assert.equal(seller.registrationId, '[HRA-Eintrag]');
    assert.equal(seller.legalInformation, '123/456/7890, HRA-Eintrag in […]');
  });
}

test('KoSIT UBL: reads the payment means text next to the code', () => {
  const means = parseFixture('03.06a-INVOICE_ubl.xml').payment.means[0];

  assert.equal(means.code, '58');
  assert.equal(means.text, 'SEPA-Überweisung');
});
