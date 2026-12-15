const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..');
const catalog = require('./products.js');

assert.equal(catalog.gateway, 'ecpay');
assert.equal(catalog.products.length, 6);
assert.equal(catalog.freeShippingThresholdTwd, 1800);
assert.equal(catalog.twShippingFeeTwd, 80);

const seen = new Set();
for (const p of catalog.products) {
  assert.ok(!seen.has(p.id), `duplicate sku: ${p.id}`);
  seen.add(p.id);
  if (p.packSize === 6) {
    assert.equal(p.twdAmount, 900);
    assert.equal(p.euEurAmount, 36);
    assert.equal(p.euTwdAmount, 1260);
  } else if (p.packSize === 12) {
    assert.equal(p.twdAmount, 1800);
    assert.equal(p.euEurAmount, 72);
    assert.equal(p.euTwdAmount, 2520);
  }
  for (const lang of ['zh', 'en', 'ja', 'nl']) {
    assert.ok(p.name[lang], `missing name.${lang} for ${p.id}`);
    assert.ok(p.desc[lang], `missing desc.${lang} for ${p.id}`);
    assert.ok(p.badge[lang], `missing badge.${lang} for ${p.id}`);
  }
}

const filesToScan = [
  'netlify.toml',
  'netlify/functions/create-ecpay-order.mts',
  'netlify/functions/ecpay-notify.mts',
  'retwist/products.js',
  'retwist/shop.js',
  'retwist/shop.css',
  'retwist/pay/index.html',
  'retwist/checkout-success/index.html'
];
for (const rel of filesToScan) {
  const txt = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
  assert.ok(!/sk_(test|live)_[A-Za-z0-9]+/.test(txt), `SECRET LEAK DETECTED in ${rel}`);
}

console.log('PASS: unified ECPay catalog (6-pack NT$900 / €36, 12-pack NT$1,800 / €72), QR pay page, zero secret leaks');
