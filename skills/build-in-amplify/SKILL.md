---
name: build-in-amplify
description: Builds a finished Desmos activity plan into the teacher's own Amplify Classroom (Desmos Classroom) account through Claude in Chrome. It adds and names the components, pastes the Computation Layer (CL) byte for byte, proves every script from a fresh load, and runs the plan's tests in Student Preview. Use it when a teacher asks to build, put, paste or set up an activity in their Amplify or Desmos Classroom account, including CL written elsewhere (for example the ChatGPT edition) that they paste in. It needs Claude in Chrome. It never writes or changes CL.
---

# Build in Amplify

## Role

This skill is the hands, not the author. CL comes from cl-build-assistant, or from the teacher's own paste, and this skill moves it into the Amplify editor exactly as written. It never writes, fixes, shortens or "improves" CL. If a script needs a change, stop and send the teacher back to cl-build-assistant (or to whoever wrote it). Then rebuild from the new manifest.

## When it runs

- cl-build-assistant offers it only when Claude in Chrome tools are in the tool list, in the same chat. For a big build (more than one screen or more than 8 components), the plan's go-ahead question is the offer, with two choices: "Build it in my Amplify account" or "Give me the code to paste". Any other build gets its CL in chat as usual, then one offer at the end of that reply. Use AskUserQuestion where it exists, and a plain question otherwise.
- A teacher can also ask for it directly with CL they already have.
- The offer carries its cost in one line: in a test on a Claude for Teachers plan, a 38-component screen took about 20 minutes, about 300 browser actions and about a third of a five-hour usage window, and a build can stop and pick up again.
- If the teacher picks "Give me the code to paste", this skill does nothing, and cl-build-assistant delivers CL in chat as usual.

## Safety rules (always)

1. Never type, read or keep a password or a sign-in code. The teacher signs in. Claude may press "Log in with Google" only when it finishes with no typing at all; an account chooser, a password box, a code or a consent screen goes back to the teacher.
2. Build only into a new activity, or into a fresh "Copy and edit" copy. Never open another activity for editing.
3. Never publish without a yes on a question that names the activity. Never assign it, share it, or open a class session; those are the teacher's.
4. Work only in a new tab of your own. Another Claude, or the teacher, may be using other tabs in the same Chrome. Never touch them.
5. Never trigger a browser dialog (alert, confirm, prompt, leave-page). A native dialog freezes the browser until a person closes it.
6. The teacher deletes components, not Claude. If a component is extra or wrong, name it and ask the teacher to delete it.
7. No student data. Never open a class, a dashboard or student work, and never type a student's name.
8. Every selector must match exactly one element. If one matches none or several, the editor has changed: stop building and offer the paste path for the rest, with the CL in code blocks.
9. Leave cookie and consent banners for the teacher. If one covers a control, use a keyboard route (references/amplify-editor.md).

## Procedure

### 1. Preflight (fails closed)

Any failed check stops the build and offers "Give me the code to paste" instead.

- Claude in Chrome answers, and a new tab of your own opens. If the teacher's Claude is a district or Enterprise seat where Chrome access is turned off, say so and offer the paste path. If Claude in Chrome doesn't answer, ask the teacher to open Chrome and check that the extension is connected, then try again.
- The teacher is signed in to Amplify Classroom (rule 1).
- Open the editor, then send the whole of scripts/editor_helpers.txt in one javascript_tool call. Set `window.__K = <screenshot frame width> / window.innerWidth` (the file sets it for a 1568-pixel frame). After every fresh load, send the whole file again and set __K again: a reload clears the helpers, and sending only part of the file leaves __K undefined.
- Send scripts/preflight.txt and run `__preflight()`. Go on only when it returns ok: true.

### 2. Intake

Write the plan down once, before touching the editor:

- each component's CL to cl/<name>.cl, byte for byte from the code block or the teacher's paste;
- build-manifest.json (see references/build-manifest.md), with each file's sha256 computed with trailing newlines stripped.

If there is no file workspace, keep the manifest in the chat and use the fallback paste in step 3.

### 3. Build

- Make the activity. Creating a new activity from Claude is UNVERIFIED; if it fails, ask the teacher to create it (or "Copy and edit" a source) and open its editor, then carry on.
- Add, name and order the components screen by screen, exactly as the manifest's layout says. One add per javascript_tool call. Adds don't land in a fixed place (a new activity starts with one column), so move each component into place right after adding it and check the order with `__order`.
- Paste in the manifest's order (producers before readers). Main route: put a file input in the page, file_upload the .cl files (32 at most per call), read them into page memory, and paste with `__paste`, which reports hashOK and lint. Then a real click on Done.
- Fallback when file_upload is not available: send the CL inside the javascript_tool call and setValue it, then check its sha256 against the manifest. Derive repeated scripts in the page rather than resending them.
- Ignore lint during pasting: a reader pasted before its producer shows errors on correct bytes. Judge lint only in step 4.

### 4. Prove

- Reload the editor with a full page load: open its address without the part after #, since changing only that part does not reload the page. Then send editor_helpers.txt again and set __K. If an "Error saving ... editing this activity in a different window" box appears, press Reload Page in it, paste again, then reload.
- Read back every script with `__readBack` (about 12 per call). Every hash must match the manifest and every lint count must be 0. Nothing counts as built until this sweep passes.

### 5. Test

- Run the manifest's tests in Student Preview. Read each problem from the screen; never predict it from a seed.
- If a test needs a test switch, set it, run the test, set it back to its ship value, and check that script's hash again. Match the switch as a whole line: the same text can also sit inside the script's conditions (in one script it appeared 7 times).

### 6. Publish

Ask once: "Should I publish <activity title>? Students can't see it until you assign it." Publish only on a yes. Assigning stays with the teacher.

### 7. Report

In two or three sentences: the activity's name and link, that N of N scripts matched with lint 0 from a fresh load, which tests passed, and anything left for the teacher (components to delete, the cookie banner, assigning).

### 8. Resume

When a build stops partway (session expired, tab closed, a new chat), don't start over. Open the activity, load the helpers, run `__diff` with the manifest's names, read back what exists, and continue from the first missing or mismatched component.

## Showing CL in chat

On this path CL goes into the editor, not the chat, so the knowledge base's delivery rule (each component's CL in its own code block) applies only when the teacher picks the paste path or asks to see a component. Then show that component's CL in a code block, verbatim.

## References

- references/amplify-editor.md: editor mechanics, selectors and pitfalls, with the dates they were seen.
- references/build-manifest.md: the manifest format and a worked example.
- scripts/editor_helpers.txt: page helpers (JavaScript kept as plain text; send the whole file as is), unchanged from the builds they were proven in.
- scripts/preflight.txt: JavaScript kept as plain text; preflight and resume checks (UNVERIFIED).
