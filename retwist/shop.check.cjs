const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..');
const catalog = require('./products.js');

assert.equal(catalog.currency, 'eur');
assert.equal(catalog.products.length, 6);
assert.ok(catalog.freeShippingThresholdCents > 0);
assert.ok(catalog.freeShippingThresholdTwd > 0);
assert.ok(catalog.twShippingFeeTwd > 0);
assert.ok(catalog.checkoutApiUrl.startsWith('https://'));
assert.ok(catalog.ecpayApiUrl.startsWith('https://'));

const seen = new Set();
for (const p of catalog.products) {
  assert.ok(!seen.has(p.id), `duplicate sku: ${p.id}`);
  seen.add(p.id);
  assert.ok(Number.isInteger(p.unitAmount) && p.unitAmount > 0, `bad eur price: ${p.id}`);
  assert.ok(Number.isInteger(p.twdAmount) && p.twdAmount > 0, `bad twd price: ${p.id}`);
  assert.match(p.priceId, /^price_[A-Za-z0-9]+$/, `bad Stripe priceId: ${p.id}`);
  assert.match(p.paymentLink, /^https:\/\/buy\.stripe\.com\//, `bad paymentLink: ${p.id}`);
  for (const lang of ['zh', 'en', 'ja', 'nl']) {
    assert.ok(p.name[lang], `missing name.${lang} for ${p.id}`);
    assert.ok(p.desc[lang], `missing desc.${lang} for ${p.id}`);
    assert.ok(p.badge[lang], `missing badge.${lang} for ${p.id}`);
  }
}

// Security check: no Stripe secret keys in repo files
const filesToScan = [
  'netlify.toml',
  'netlify/functions/create-checkout-session.mts',
  'netlify/functions/create-ecpay-order.mts',
  'netlify/functions/ecpay-notify.mts',
  'retwist/products.js',
  'retwist/shop.js',
  'retwist/shop.css',
  'retwist/index.html',
  'retwist/designer_2026/index.html',
  'retwist/designers_2025/index.html',
  'retwist/lucky_bang/index.html',
  'retwist/checkout-success/index.html'
];
for (const rel of filesToScan) {
  const txt = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
  assert.ok(!/sk_(test|live)_[A-Za-z0-9]+/.test(txt), `SECRET LEAK DETECTED in ${rel}`);
  assert.ok(!/rk_(test|live)_[A-Za-z0-9]+/.test(txt), `SECRET LEAK DETECTED in ${rel}`);
}

for (const rel of ['retwist/index.html', 'retwist/designer_2026/index.html', 'retwist/designers_2025/index.html', 'retwist/lucky_bang/index.html']) {
  const html = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
  assert.ok(html.includes('id="retwist-shop-mount"'), `missing shop mount in ${rel}`);
  assert.ok(html.includes('products.js'), `missing products.js in ${rel}`);
  assert.ok(html.includes('shop.js'), `missing shop.js in ${rel}`);
  assert.ok(html.includes('shop.css'), `missing shop.css in ${rel}`);
}

console.log('PASS: 6 RE:TWIST EUR+TWD products, ECPay+Stripe functions, zero secret leaks, all 4 shop pages wired');
