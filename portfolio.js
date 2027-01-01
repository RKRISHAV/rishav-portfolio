'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('.menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  one('nav').classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
// Results can be explored with the keyboard as well as the two arrows.
const tabs = all('[role=tab]');
let current = 0;
function showResult(index, focus = false) {
  current = (index + tabs.length) % tabs.length;
  tabs.forEach((tab, i) => {
    const active = current === i;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
  if (focus) tabs[current].focus({preventScroll:true});
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => showResult(i));
  tab.addEventListener('keydown', e => {
    const keys = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:tabs.length-1};
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      showResult(keys[e.key], true);
    }
  });
});
all('[data-step]').forEach(button => button.addEventListener('click', () => showResult(current + Number(button.dataset.step))));
function choose(selector, handler) {
  const buttons = all(selector);
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
    handler(i);
  }));
}
choose('.filter button', index => {
  const type = ['', 'sales', 'engineering'][index];
  all('[data-type]').forEach(el => { el.hidden = !el.dataset.type.includes(type); });
});
const examples = [
  one('#reply').textContent,
  'Catalyst is for students already enrolled in college or university who want to build software engineering skills.',
  'Catalyst runs for two years alongside your college studies.'
];
choose('.questions button', index => { one('#reply').textContent = examples[index]; });
function priceComparison() {
  const fees = one('#fees').checked;
  const a = 58 + (fees ? 14 : 0);
  const b = 62 + (fees ? 5 : 0);
  one('#store-a').textContent = '₹' + a;
  one('#store-b').textContent = '₹' + b;
  one('#saving').textContent = 'Store ' + (a < b ? 'A' : 'B') + ' saves you ₹' + Math.abs(a-b) + (fees ? ' with fees.' : ' before fees.');
}
one('#fees').addEventListener('change', priceComparison);
priceComparison();
const form = one('form');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const submit = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  if (submit.disabled) return;
  submit.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch('/', {
      method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams(new FormData(form)).toString(),
      signal:AbortSignal.timeout(15000)
    });
    if (!response.ok || (response.headers.get('content-type')?.includes('text/html') && (await response.text()).includes('id="intro"'))) throw new Error('Submission failed');
    form.reset();
    window.location.assign(form.action);
  } catch {
    const fields = new FormData(form);
    const draft = document.createElement('a');
    const body = fields.get('message') + '\n\n' + fields.get('name') + '\n' + fields.get('email');
    draft.href = one('.email').href + '?subject=' + encodeURIComponent(fields.get('topic')) + '&body=' + encodeURIComponent(body);
    draft.textContent = 'Open this message in your email app ↗';
    status.textContent = 'Delivery could not be confirmed. Your message is still here. ';
    status.append(draft);
    submit.disabled = false;
  }
});

const policies = [
  ['How long is the team trial?', '14 days. The trial guide gives an explicit duration.', 'Trial guide · p. 2', '“Team trials run for 14 days from activation.”'],
  ['Can I promise SSO on the Team plan?', 'No. Single sign-on is restricted to Enterprise. Confirm the plan before quoting.', 'Plan guide · p. 4', '“Single sign-on is available on Enterprise only.”'],
  ['Can we guarantee storage in India?', 'Unconfirmed. Ask the security team for a written residency commitment before replying.', 'No supporting passage', 'Neither the trial guide nor the plan guide specifies a storage location.']
];
choose('.lab button', index => {
  ['ask', 'answer', 'source', 'quote'].forEach((id,i) => {
    document.getElementById(id).textContent = policies[index][i];
  });
});
function revealTarget(hash) {
  if (!hash.startsWith('#')) return;
  const target = document.getElementById(hash.slice(1));
  if (target?.closest('[data-type][hidden]')) one('.filter button').click();
}
all('a[href^="#"]').forEach(a => a.addEventListener('click', () => revealTarget(a.hash)));
window.addEventListener('hashchange', () => revealTarget(location.hash));
