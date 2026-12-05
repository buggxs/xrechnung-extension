import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadScripts } from './load-script.mjs';

const { XRechnungRenderer } = loadScripts(
  ['js/xrechnung-formatter.js', 'js/xrechnung-renderer.js'],
  ['XRechnungRenderer'],
);

function rendererFor({ number = '', typeCode = '380', sellerName = '' }) {
  return new XRechnungRenderer({
    currency: 'EUR',
    header: { number, typeCode, isCreditNote: false },
    seller: { name: sellerName },
  });
}

test('builds the document title from invoice type, number and seller', () => {
  const renderer = rendererFor({
    number: 'RE-2026-0042',
    sellerName: 'Muster  Werkstatt\nGmbH',
  });

  assert.equal(
    renderer.documentTitle(),
    'Rechnung RE-2026-0042 – Muster Werkstatt GmbH',
  );
});

test('leaves missing number or seller out of the document title', () => {
  assert.equal(
    rendererFor({ typeCode: '381', sellerName: 'Muster GmbH' }).documentTitle(),
    'Gutschrift – Muster GmbH',
  );
  assert.equal(
    rendererFor({ number: 'RE-1' }).documentTitle(),
    'Rechnung RE-1',
  );
});

test('uses the invoice number as file name for the XML download', () => {
  assert.equal(
    rendererFor({ number: 'RE-2026_0042' }).xmlFileName(),
    'RE-2026_0042.xml',
  );
  assert.equal(
    rendererFor({ number: 'RE/2026/../42' }).xmlFileName(),
    'RE_2026_42.xml',
  );
});

test('falls back to rechnung.xml without a usable invoice number', () => {
  assert.equal(rendererFor({}).xmlFileName(), 'rechnung.xml');
  assert.equal(rendererFor({ number: '../..' }).xmlFileName(), 'rechnung.xml');
});
