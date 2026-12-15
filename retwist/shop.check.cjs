const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..');
const catalog = require('./products.js');

assert.equal(catalog.gateway, 'tappay');
assert.equal(catalog.products.length, 6);
assert.equal(catalog.freeShippingThresholdTwd, 1800);
assert.equal(catalog.twShippingFeeTwd, 80);
assert.ok(catalog.tappay && catalog.tappay.appId && catalog.tappay.appKey && catalog.tappay.payApiUrl);

for (const p of catalog.products) {
  if (p.packSize === 6) {
    assert.equal(p.twdAmount, 900);
    assert.equal(p.euEurAmount, 36);
    assert.equal(p.euTwdAmount, 1260);
  } else if (p.packSize === 12) {
    assert.equal(p.twdAmount, 1800);
    assert.equal(p.euEurAmount, 72);
    assert.equal(p.euTwdAmount, 2520);
  }
}

const checkoutHtml = fs.readFileSync(path.join(repoRoot, 'retwist/checkout/index.html'), 'utf8');
assert.ok(checkoutHtml.includes('js.tappaysdk.com/sdk/tpdirect/v5.19.2'));
assert.ok(checkoutHtml.includes('TPDirect.card.setup'));
assert.ok(checkoutHtml.includes('TPDirect.card.getPrime'));
assert.ok(checkoutHtml.includes('TPDirect.paymentRequestApi'));

const filesToScan = [
  'netlify/functions/tappay-pay.mts',
  'retwist/products.js',
  'retwist/shop.js',
  'retwist/checkout/index.html',
  'retwist/pay/index.html',
  'retwist/checkout-success/index.html'
];
for (const rel of filesToScan) {
  const txt = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
  assert.ok(!/sk_(test|live)_[A-Za-z0-9]+/.test(txt), `SECRET LEAK DETECTED in ${rel}`);
}

console.log('PASS: TapPay custom checkout page, Pay-by-Prime backend, 6-pack NT$900/€36 & 12-pack NT$1,800/€72 catalog');
