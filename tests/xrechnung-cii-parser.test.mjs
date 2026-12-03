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

// Differences between the UBL and CII file of a KoSIT pair that do not come from the mapping.
const PAIR_EXCEPTIONS = {
  // UBL writes the note subject code (BT-21) into the text ("#ADU#..."), CII has its own SubjectCode element.
  notes: (invoice) => delete invoice.notes,
  // The UBL parser takes PartyName as trading name, which is the only name of a UBL payee; CII has no trading name there.
  payeeTradingName: (invoice) => delete invoice.payee.tradingName,
  // The CII file of 02.01a states RoundingAmount 0, the UBL file has no PayableRoundingAmount.
  rounding: (invoice) => delete invoice.totals.rounding,
};
const PAIRS = [
  { name: '01.01a', exceptions: ['notes'] },
  { name: '02.01a', exceptions: ['notes', 'payeeTradingName', 'rounding'] },
];

function readFixture(file) {
  return readFileSync(
    new URL(`./fixtures/kosit/${file}`, import.meta.url),
    'utf8',
  );
}

// The parser runs in its own vm realm; cloning lets deepEqual compare plain objects of this realm.
function parse(xml) {
  return structuredClone(new XRechnungParser().parse(xml));
}

function parseWithout(file, exceptions) {
  const invoice = parse(readFixture(file));
  exceptions.forEach((exception) => PAIR_EXCEPTIONS[exception](invoice));

  return invoice;
}

for (const { name, exceptions } of PAIRS) {
  test(`KoSIT ${name}: UBL and CII give the same invoice model`, () => {
    assert.deepEqual(
      parseWithout(`${name}-INVOICE_uncefact.xml`, exceptions),
      parseWithout(`${name}-INVOICE_ubl.xml`, exceptions),
    );
  });
}

test('reads CII independent of the namespace prefixes and converts dates in format 102', () => {
  const xml = readFixture('01.01a-INVOICE_uncefact.xml');
  const renamedXml = ['rsm', 'ram', 'udt'].reduce(
    (renamed, prefix) =>
      renamed
        .replaceAll(`${prefix}:`, `x${prefix}:`)
        .replaceAll(`xmlns:${prefix}=`, `xmlns:x${prefix}=`),
    xml,
  );
  const invoice = parse(renamedXml);

  assert.notEqual(renamedXml, xml);
  assert.deepEqual(invoice, parse(xml));
  assert.equal(invoice.header.issueDate, '2016-04-04');
  assert.deepEqual(invoice.lines[0].period, {
    start: '2016-01-01',
    end: '2016-12-31',
  });
});

test('takes the tax total in the invoice currency, not the accounting currency', () => {
  const xml = readFixture('02.01a-INVOICE_uncefact.xml').replace(
    /(<ram:TaxTotalAmount currencyID="EUR">2048.44<\/ram:TaxTotalAmount>)\s*<ram:TaxTotalAmount currencyID="GBP">2048.44<\/ram:TaxTotalAmount>/,
    '<ram:TaxTotalAmount currencyID="GBP">1750.00</ram:TaxTotalAmount>$1',
  );

  assert.match(xml, /GBP">1750.00/);
  assert.equal(parse(xml).totals.tax, '2048.44');
});

test('treats CII type code 381 as credit note and keeps amounts as written', () => {
  const xml = readFixture('01.01a-INVOICE_uncefact.xml').replace(
    '<ram:TypeCode>380</ram:TypeCode>',
    '<ram:TypeCode>381</ram:TypeCode>',
  );
  const invoice = parse(xml);

  assert.equal(invoice.header.isCreditNote, true);
  assert.equal(invoice.header.typeCode, '381');
  assert.equal(invoice.totals.payable, '336.9');
});

test('rejects a CII document without invoice content with an explanation', () => {
  const xml =
    '<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"/>';

  assert.throws(
    () => parse(xml),
    (error) => {
      assert.ok(error instanceof UnsupportedInvoiceError);
      assert.match(error.message, /keine vollständige XRechnung im CII-Format/);
      return true;
    },
  );
});
