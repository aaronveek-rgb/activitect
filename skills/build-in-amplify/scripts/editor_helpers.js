// chrome_helpers.js: page helpers used through Claude in Chrome javascript_tool on 2026-12-06 to build
// "Square Root Equations — 5 Rounds" in the Amplify editor. Paste the blocks you need; each defines window.__* helpers.
// Screenshot clicks: screenshot coordinates = CSS px * __K (the window here had devicePixelRatio 1.125, so 1568/1707).

// ---------- editor: components ----------
window.__K = 1568 / window.innerWidth;     // replace 1568 with the screenshot frame width you see
window.__fire = function (el) {             // palette add: synthetic pointer events on .component-thumbnail[aria-label="TYPE"]
  const r = el.getBoundingClientRect();
  const o = {bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, isPrimary: true, button: 0, buttons: 1};
  el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new MouseEvent('mousedown', o));
  el.dispatchEvent(new PointerEvent('pointerup', {...o, buttons: 0})); el.dispatchEvent(new MouseEvent('mouseup', {...o, buttons: 0}));
  el.dispatchEvent(new MouseEvent('click', {...o, buttons: 0}));
};
window.__card = function (inp) {           // header card: holds the name input, copy span, handle, Open Script
  let c = inp;
  while (c && !(c.querySelector && c.querySelector('span[id^="copy-component-btn-"]') && c.querySelector('button[aria-label="Open Script"]'))) c = c.parentElement;
  return c;
};
window.__root = function (name) {          // whole component (.edit-view-container) for a Multiple Choice or Math Response
  const inp = [...document.querySelectorAll('input[placeholder="Name this component"]')].find(i => i.value === name);
  let c = inp; while (c && !/Add an option|Ask student/.test(c.textContent)) c = c.parentElement; return c;
};
window.__setName = function (inp, val) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  inp.focus(); setter.call(inp, val);
  inp.dispatchEvent(new Event('input', {bubbles: true})); inp.dispatchEvent(new Event('change', {bubbles: true}));
  inp.blur(); inp.dispatchEvent(new FocusEvent('blur', {bubbles: true}));
};
window.__handleOf = function (name) {
  const inp = [...document.querySelectorAll('input[placeholder="Name this component"]')].find(i => i.value === name);
  return __card(inp).querySelector('.edit-view-drag-handle');
};
// ArrowLeft/ArrowRight move a component between columns (it lands at about the same height);
// ArrowUp/ArrowDown move it within its column. Palette adds land at the end of the right column.
window.__key = async function (name, key, n) {
  for (let i = 0; i < n; i++) {
    const h = __handleOf(name); h.focus();
    h.dispatchEvent(new KeyboardEvent('keydown', {key, code: key, bubbles: true, cancelable: true}));
    await new Promise(r => setTimeout(r, 350));
  }
};
window.__order = function () {
  const ins = [...document.querySelectorAll('input[placeholder="Name this component"]')].map(i => { const r = i.getBoundingClientRect(); return {n: i.value, x: Math.round(r.left), y: Math.round(r.top + window.scrollY)}; });
  return {L: ins.filter(o => o.x < 700).sort((a, b) => a.y - b.y).map(o => o.n), R: ins.filter(o => o.x >= 700).sort((a, b) => a.y - b.y).map(o => o.n)};
};
// Multiple Choice: add, name, then (real clicks) type option 1, click "Add an option", type option 2; then __finishMC.
window.__addMC2 = async function (name) {
  __fire(document.querySelector('.component-thumbnail[aria-label="Multiple Choice"]'));
  await new Promise(r => setTimeout(r, 1500));
  const blank = [...document.querySelectorAll('input[placeholder="Name this component"]')].find(i => !i.value);
  __setName(blank, name); await new Promise(r => setTimeout(r, 400));
  const root = __root(name); root.scrollIntoView({block: 'center'}); await new Promise(r => setTimeout(r, 600));
  const pm = root.querySelector('.ProseMirror');
  const add = [...root.querySelectorAll('span')].find(e => e.children.length === 0 && /Add an option/.test(e.textContent));
  const c = (el) => { const r = el.getBoundingClientRect(); return [Math.round((r.left + Math.min(40, r.width / 2)) * __K), Math.round((r.top + r.height / 2) * __K)]; };
  return JSON.stringify({pm: c(pm), add: c(add)});
};
window.__finishMC = async function (name, after) {   // clears "Ask student to explain" (checked by default) and places the MC after `after`
  const root = __root(name);
  const cb = [...root.querySelectorAll('input[type=checkbox]')].find(c => /Ask student/.test((c.closest('label') || c.parentElement).textContent));
  if (cb && cb.checked) { cb.click(); await new Promise(r => setTimeout(r, 500)); }
  await __key(name, 'ArrowLeft', 1);
  let o = __order().L; const want = o.indexOf(after) + 1; const cur = o.indexOf(name);
  if (cur > want) await __key(name, 'ArrowUp', cur - want); else if (cur < want) await __key(name, 'ArrowDown', want - cur - 1);
  return JSON.stringify(__order());
};
window.__addNote = async function (name, after) {   // one per call: five in one call passed the 45 s CDP limit
  __fire(document.querySelector('.component-thumbnail[aria-label="Note"]'));
  await new Promise(r => setTimeout(r, 1500));
  const blank = [...document.querySelectorAll('input[placeholder="Name this component"]')].find(i => !i.value);
  __setName(blank, name); await new Promise(r => setTimeout(r, 500));
  await __key(name, 'ArrowLeft', 1);
  let o = __order().L; const want = o.indexOf(after) + 1; const cur = o.indexOf(name);
  if (cur > want) await __key(name, 'ArrowUp', cur - want); else if (cur < want) await __key(name, 'ArrowDown', want - cur - 1);
  return __order().L.join(' ');
};

// ---------- editor: scripts ----------
// Load: inject <input type=file id=__clUpload multiple>, file_upload the .cl files (32 per call at most), then
//   window.__CL[name] = await file.text() for each; hashes.json into window.__H.
window.__sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
window.__idOf = function (name) { const inp = [...document.querySelectorAll('input[placeholder="Name this component"]')].find(i => i.value === name); return __card(inp).querySelector('span[id^="copy-component-btn-"]').id.replace('copy-component-btn-', ''); };
window.__open = async function (name) {
  const inp = [...document.querySelectorAll('input[placeholder="Name this component"]')].find(i => i.value === name);
  __card(inp).querySelector('button[aria-label="Open Script"]').click(); await new Promise(r => setTimeout(r, 1200));
  return location.hash.includes('script=component/' + __idOf(name));     // never return location.hash itself: the tool blocks it
};
window.__paste = async function (name) {    // then a REAL click on .done-btn (here at screenshot 1465,66)
  if (!location.hash.includes('script=component/' + __idOf(name))) return {name, err: 'wrong script open'};
  const cm = document.querySelector('.script-edit-view .CodeMirror').CodeMirror;
  cm.setValue(window.__CL[name].replace(/\n+$/, '')); await new Promise(r => setTimeout(r, 1800));
  const h = await __sha(cm.getValue().replace(/\n+$/, ''));
  return {name, hashOK: h === window.__H[name], lint: document.querySelectorAll('.script-edit-view .CodeMirror-lint-marker-error').length};
};
window.__openPaste = async function (name) { if (!(await __open(name))) return JSON.stringify({name, err: 'open failed'}); return JSON.stringify(await __paste(name)); };
// Read-back after a fresh load: no Done click needed; closing by resetting the hash works. About 12 per call.
window.__readBack = async function (name) {
  if (!window.__step) window.__step = location.hash.match(/step=([^&]+)/)[1];
  const inp = [...document.querySelectorAll('input[placeholder="Name this component"]')].find(i => i.value === name);
  if (!inp) return name + ':missing';
  __card(inp).querySelector('button[aria-label="Open Script"]').click(); await new Promise(r => setTimeout(r, 1300));
  if (!location.hash.includes('script=component/' + __idOf(name))) return name + ':notopen';
  const cm = document.querySelector('.script-edit-view .CodeMirror').CodeMirror;
  const h = (await __sha(cm.getValue().replace(/\n+$/, ''))).slice(0, 12);
  const lint = document.querySelectorAll('.script-edit-view .CodeMirror-lint-marker-error').length;
  location.hash = 'step=' + window.__step; await new Promise(r => setTimeout(r, 500));
  return name + ':' + h + ':' + lint;
};

