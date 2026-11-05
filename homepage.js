// Homepage behavior: progressive enhancement; form success follows a successful response.
if (window.AOS) AOS.init({ duration: 650, once: true, offset: 40, disable: window.matchMedia('(prefers-reduced-motion: reduce)').matches });
async function submitContact(event) {
  event.preventDefault();
  const form = event.target;
  const button = form.querySelector('button[type="submit"]');
  const success = document.getElementById('thank-you');
  const failure = document.getElementById('form-error');
  if (button.disabled) return;
  button.disabled = true;
  form.setAttribute('aria-busy', 'true');
  success.classList.remove('visible');
  failure.hidden = true;
  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Submission failed');
    form.reset();
    success.classList.add('visible');
  } catch {
    failure.hidden = false;
  } finally {
    button.disabled = false;
    form.removeAttribute('aria-busy');
  }
}
// Reflect the actual language code for assistive technologies.
const languageObserver = new MutationObserver(() => {
  document.documentElement.lang = document.documentElement.dataset.lang === 'zh' ? 'zh-Hant' : document.documentElement.dataset.lang;
});
languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
document.documentElement.lang = document.documentElement.dataset.lang === 'zh' ? 'zh-Hant' : document.documentElement.dataset.lang;

// Material discovery: native buttons keep focus; hashes reveal hidden product groups.
const materialButtons = Array.from(document.querySelectorAll('[data-material-filter]'));
const materialStories = Array.from(document.querySelectorAll('[data-material]'));
function selectMaterial(value) {
  if (value !== 'all' && !materialStories.some(story => story.dataset.material === value)) return;
  materialStories.forEach(story => { story.hidden = value !== 'all' && story.dataset.material !== value; });
  materialButtons.forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.materialFilter === value)); });
  const active = materialButtons.find(button => button.dataset.materialFilter === value);
  const status = document.getElementById('material-filter-status');
  if (active && status) status.textContent = active.querySelector('strong').textContent;
}
function revealMaterialTarget(hash) {
  if (!hash || hash === '#') return;
  let id;
  try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
  const target = document.getElementById(id);
  const story = target && target.closest('[data-material]');
  if (story) selectMaterial(story.dataset.material);
}
materialButtons.forEach(button => button.addEventListener('click', () => selectMaterial(button.dataset.materialFilter)));
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) revealMaterialTarget(link.getAttribute('href'));
});
window.addEventListener('hashchange', () => revealMaterialTarget(window.location.hash));
if (materialStories.length) {
  selectMaterial('ocean');
  revealMaterialTarget(window.location.hash);
}
