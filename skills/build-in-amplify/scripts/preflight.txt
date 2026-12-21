// preflight.js: UNVERIFIED. Written 2026-12-06 for the build-in-amplify skill draft; never run in the editor.
// Load editor_helpers.js first: these checks use __card.
// Observable that confirms it: in an open Amplify activity editor, __preflight() returns ok:true with each
// palette count 1 and cardsOK true; on any other page it returns ok:false. __diff(names) lists the manifest
// names missing from the current screen and any named components the manifest does not list.

window.__preflight = function () {
  const types = ['Note', 'Math Response', 'Action Button', 'Multiple Choice'];
  const palette = {};
  for (const t of types) palette[t] = document.querySelectorAll('.component-thumbnail[aria-label="' + t + '"]').length;
  const names = [...document.querySelectorAll('input[placeholder="Name this component"]')];
  const cardsOK = names.every(i => {
    const c = __card(i);
    return !!c && c.querySelectorAll('button[aria-label="Open Script"]').length === 1
      && c.querySelectorAll('span[id^="copy-component-btn-"]').length === 1
      && c.querySelectorAll('.edit-view-drag-handle').length === 1;
  });
  const helpers = ['__fire', '__card', '__setName', '__key', '__order', '__open', '__paste', '__readBack', '__sha']
    .every(f => typeof window[f] === 'function');
  const kSet = typeof window.__K === 'number' && window.__K > 0;
  const ok = helpers && kSet && types.every(t => palette[t] === 1) && cardsOK;
  return JSON.stringify({ok, helpers, kSet, palette, components: names.length, cardsOK});
};

window.__diff = function (names) {
  const have = [...document.querySelectorAll('input[placeholder="Name this component"]')].map(i => i.value);
  const dup = have.filter((n, k) => n && have.indexOf(n) !== k);
  return JSON.stringify({
    missing: names.filter(n => !have.includes(n)),
    extra: have.filter(n => n && !names.includes(n)),
    unnamed: have.filter(n => !n).length,
    duplicate: dup
  });
};
