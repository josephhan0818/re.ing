const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const translationsContext = {};
vm.runInNewContext(fs.readFileSync('translations.js', 'utf8').split('// Initialize language on page load')[0].replace('const translations =', 'var translations ='), { ...translationsContext, document: { querySelectorAll: () => [] } });
// Validate every translated HTML key in each supported language.
const ctx = { document: { addEventListener() {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('translations.js','utf8') + '\nthis.copy = translations;', ctx);
for (const match of html.matchAll(/data-i18n="([^"]+)"/g)) {
  for (const lang of ['zh','en','ja','nl']) assert.ok(ctx.copy[lang][match[1]], `${lang}: ${match[1]}`);
}
const slides = [...html.matchAll(/class="work-link" href="([^"]+)"/g)].map(m => m[1]);
assert.equal(slides.length, 8);
assert.ok(slides.every(link=>link==='#contact'));
assert.equal((html.match(/class="material-interest" href="#contact"/g)||[]).length,7);
for (const link of html.matchAll(/href="([^"]+)"[^>]*data-i18n="explore.interestProduct"/g)) assert.equal(link[1],'#contact');
assert.ok(!html.slice(0,html.indexOf('id="contact"')).includes('href="mailto:'));
assert.ok(!html.includes('showThankYou(event)'));
// Exercise form success, HTTP failure and network failure without making requests.
async function checkForm(mode) {
  let reset = false;
  const button = {disabled:false};
  const success = {visible:false, classList:{remove(){success.visible=false},add(){success.visible=true}}};
  const failure = {hidden:true};
  const form = { action:'test-only', querySelector:()=>button, setAttribute(){}, removeAttribute(){}, reset(){reset=true} };
  const context = {
    window:{matchMedia:()=>({matches:false}),addEventListener(){},location:{hash:''}},
    document:{ addEventListener(){}, querySelectorAll:()=>[], getElementById:id=>id==='thank-you'?success:failure, documentElement:{dataset:{lang:'zh'}} },
    MutationObserver:class{observe(){}}, FormData:class{},
    fetch:async()=>{ if(mode==='network') throw Error('offline'); return {ok:mode==='success'}; }
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('homepage.js','utf8'),context);
  await context.submitContact({preventDefault(){},target:form});
  assert.equal(button.disabled,false);
  assert.equal(reset,mode==='success');
  assert.equal(success.visible,mode==='success');
  assert.equal(failure.hidden,mode==='success');
}
(async()=>{for(const mode of ['success','http','network']) await checkForm(mode);console.log('PASS: four-language copy, eight product destinations, form success and failure behavior');})().catch(error=>{console.error(error);process.exitCode=1});

// Verify exact material taxonomy and filter/hash behavior.
const catalog = JSON.parse(fs.readFileSync('material-catalog.json','utf8'));
assert.deepEqual(catalog.map(g=>g.id), ['ocean','toys','bamboo','pulp','pet','wood','pineapple']);
assert.deepEqual(catalog.find(g=>g.id==='toys').products.map(p=>p.id),['luluChair','coralChair','chainlove','balance']);
assert.ok(catalog.find(g=>g.id==='ocean').products.some(p=>p.id==='retwist'));
assert.ok(catalog.find(g=>g.id==='pulp').products.some(p=>p.id==='catBox'));
assert.ok(catalog.find(g=>g.id==='pet').products.some(p=>p.id==='rpetBag'));
assert.deepEqual(catalog.filter(g=>g.agency).map(g=>g.id),['wood','pineapple']);
for (const group of catalog) {
  assert.ok(fs.existsSync(group.originImage),group.originImage);
  assert.ok(fs.existsSync(group.processedImage),group.processedImage);
  assert.ok(html.includes(`name="origin-${group.id}" id="origin-${group.id}-raw" checked`));
  for (const product of group.products) {
    assert.ok(fs.existsSync(product.image), product.image);
    assert.ok(html.includes(`href="${product.url}"`), product.url);
  }
}
assert.deepEqual(catalog.find(g=>g.id==='pet').products.map(p=>p.id),['rpetBag','rpetNeckWarmer','rpetScarf']);
const stories = catalog.map(g=>({dataset:{material:g.id},hidden:false}));
const buttons = ['all',...catalog.map(g=>g.id)].map(id=>({dataset:{materialFilter:id},setAttribute(k,v){this[k]=v},querySelector(){return {textContent:id}},addEventListener(){}}));
const discovery = {window:{addEventListener(){},location:{hash:''}},document:{
 querySelectorAll:s=>s==='[data-material]'?stories:buttons,
 addEventListener(){},getElementById:id=> id==='material-filter-status'?{textContent:''}:id==='product-catBox'?{closest:()=>stories[3]}:null
}};
vm.createContext(discovery);
vm.runInContext('//'+fs.readFileSync('homepage.js','utf8').split('// Material discovery:')[1],discovery);
assert.equal(stories.filter(s=>!s.hidden).length,1);
assert.equal(stories[0].hidden,false);
discovery.selectMaterial('toys'); assert.equal(stories[1].hidden,false); assert.equal(stories[0].hidden,true);
discovery.selectMaterial('all'); assert.ok(stories.every(s=>!s.hidden));
discovery.revealMaterialTarget('#product-catBox'); assert.equal(stories[3].hidden,false); assert.equal(stories.filter(s=>!s.hidden).length,1);
discovery.selectMaterial('invalid');assert.equal(stories[3].hidden,false);
discovery.revealMaterialTarget('#%xx');assert.equal(stories[3].hidden,false);
console.log('PASS: seven material groups, agency labels, filters and hidden product hash navigation');
