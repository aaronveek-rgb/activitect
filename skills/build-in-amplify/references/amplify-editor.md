# Amplify editor mechanics (Claude in Chrome)

What worked when Claude built Desmos activities in the Amplify Classroom editor through Claude in Chrome, December 3 to 6 and December 19, 2026. Selectors, coordinates and timings are as observed on those dates. Amplify changes its editor on its own schedule: a selector that no longer matches exactly once is drift, not a reason to guess a new one. Stop and offer the paste path.

## Tabs and dialogs

- Work only in a new tab of your own. Another Claude, or the teacher, may be working in other tabs of the same Chrome.
- Closing one of two tabs in Claude's tab group dissolved the group and left the other tab outside it. Keep one editor tab per build, or check the group again after closing a tab.
- Never trigger alert, confirm, prompt or a leave-page dialog. A native dialog blocks every later browser event until a person closes it.

## Starting a build

- "Copy and edit" in the activity page's ⋮ menu makes a full editable copy (names, layout, choice options). It is the quickest start when a build has the same structure as an existing activity. Rename the copy in the editor header's details dialog.
- Sign-in: if the tab lands on the Amplify sign-in page, "Log in with Google" completed with no prompt when the browser already had a Google session. On December 19 it opened a separate Google window that didn't finish by itself; hand that to the teacher. Claude never types a password.

## Components

- Add: dispatch synthetic pointerdown, mousedown, pointerup, mouseup and click at the centre of the palette's `.component-thumbnail[aria-label="TYPE"]`, where TYPE is "Note", "Math Response", "Action Button" or "Multiple Choice". A plain JS .click() does nothing. Helper: `__fire`.
- Palette adds landed at the end of the right column on December 6. On December 19 a new activity started with one column, and Notes and Action Buttons landed above the existing Math Responses. Order every add explicitly with single ArrowUp or ArrowDown steps and read the order back. ArrowRight on a component of a one-column screen makes the right column.
- Name: on `input[placeholder="Name this component"]`, use the native value setter (HTMLInputElement.prototype), then dispatch input, change and blur. Helper: `__setName`.
- Card: a component's card is the nearest ancestor of its name input that holds both `span[id^="copy-component-btn-"]` and `button[aria-label="Open Script"]`. The component id is the copy span's id after that prefix. Helpers: `__card`, `__idOf`.
- Order: synthetic keydown on the card's `.edit-view-drag-handle`, refocusing the handle before each step, about 350 ms apart. ArrowUp and ArrowDown move within a column; ArrowLeft and ArrowRight move between columns at about the same height. Helper: `__key`. Read the order back with `__order`.
- Multiple Choice: a new one has one empty option. Real-click its text box and type; real-click "Add an option" and type the next. Pressing Enter in an option's text box also adds the next option; use it when "Add an option" is covered, for example by Amplify's cookie banner (December 19). "Ask student to explain their answer" is checked by default and must be cleared; a JS click on its checkbox clears it. Helpers: `__addMC2` (returns the click points), `__finishMC`.
- "Copy component" copies to a clipboard and makes no duplicate, and the ⋯ menu has no duplicate.
- One add per javascript_tool call: five adds with reordering in one call ran past the tool's 45-second limit.

## Scripts

- Open: click the card's Open Script button. The URL hash then holds `script=component/<id>`. Before every write, check that the open script's id is the component's id. Helper: `__open`.
- Write: `document.querySelector('.script-edit-view .CodeMirror').CodeMirror.setValue(text)` with trailing newlines stripped, then hash the editor's value (trailing newlines stripped) with crypto.subtle and compare. Helper: `__paste`.
- Lint: count `.script-edit-view .CodeMirror-lint-marker-error`. Never match on the word "error" alone; other editor parts use it.
- Done is a span (`.done-btn`) that needs a real click at screenshot coordinates. A JS click on it does nothing.
- Repeated scripts: derive them in the page from one sent script and hash each, so near-duplicate CL is never retyped.
- Paste order: producers first (generators, then checkers, other notes, buttons, feedback). A reader pasted before its producer shows lint errors on bytes that hash correctly, and the errors spread to its readers. Judge lint only in the read-back sweep after the last paste.

## Byte-exact paste and the save lock

- Route: put `<input type="file" multiple>` in the editor page, call Claude in Chrome's file_upload with the .cl paths, read each with File.text() into page memory, compare sha256, setValue, and compare again. It moved 42 scripts (about 250 KB) with every hash matching from a fresh load. The CL never passes through a javascript_tool call, so the bytes in the editor are the bytes in the file.
- file_upload reads files from the chat's own file workspace. At most 32 files per call: read each batch into page memory before the next. It worked from a plain chat on December 19 (39 files in two calls).
- Proof: only a read-back after a fresh load proves a paste. A fresh load means opening the editor's address without the part after #: changing only that part leaves the page as it was (December 19). The reload clears every helper, so send editor_helpers.txt again and set __K, then open each script and check its hash and lint.
- Save lock: the editor allows one saving window per activity. After a sign-in expired and Claude signed back in, Done raised "Error saving. Try reloading the page. It looks like you're editing this activity in a different window..." and nothing saved, although the tab's value had matched its hash. Press Reload Page in that box (this tab takes over), paste again, then read back from a fresh load.
- Read-back sweep: after a fresh load no Done click is needed; close each script by setting the hash back to `step=<step id>`. About 12 scripts per call at about 1.3 s each. Return short strings or booleans. Helper: `__readBack`.
- Test switches: set one (for example a testOpenAll flag) only for preview, set it back, and check that script's hash before publishing. Match the switch line as a whole line: in one test script the switch text appeared 7 times, because its conditions use the same text (December 19).

## Student Preview

- A JS .click() works on Desmos buttons and choices in Student Preview. To type an answer, real-click the math input and type.
- Each preview session draws different problems for the same seed. A test reads the problem from the screen.
- A JS click on an already-selected choice once appeared to clear it (seen once, not isolated). Don't click a selected choice again.
- To reach later rounds in a build that unlocks them in order, play them or use the build's test switch (then set it back and re-hash).

## Claude in Chrome pitfalls

- Pixel scaling: clicks at getBoundingClientRect points landed about 8% off when the window ran at devicePixelRatio 1.125. Screenshot coordinates = CSS px x (screenshot frame width / innerWidth). Set `__K` to that ratio.
- Output filter: javascript_tool withholds query-string-like data, so returning location.hash came back blocked; long hex strings and function sources can trip it too. Return booleans or short derived strings.
- 45-second limit: a javascript_tool call that runs longer fails even if the page finishes the work.

## Note math (only when a build measures glyphs)

- Note math cannot use \phantom, \hphantom, \underset or \color: each blanks the whole math span. Use "\ " spaces.
- To measure note math, render with Desmos.MathQuill.StaticMath inside note math's own wrapper chain: `div.dcg-mathquill-wrapper > div.dcg-typeset-math > span > span.dcg-calculator-api-container-v1_13 > span`. A bare span renders in a different font and width.
