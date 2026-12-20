# build-manifest.json

The manifest is the contract between the skill that writes CL (cl-build-assistant, or the teacher's own paste) and build-in-amplify. It is written once, at intake, before the editor is touched. Every later step reads it and nothing else: what to add, what to name it, where it goes, what to paste in which order, which hash proves each paste, and what to test.

## Fields

- schema: "build-manifest/0.1".
- title: the activity's title.
- target: {"mode": "new"} for a new activity, or {"mode": "copy", "source": "<activity link the teacher gave>"} for a fresh "Copy and edit" copy. No other mode exists: the skill never edits an activity in place.
- clDir: the folder that holds the .cl files.
- hashRule: "sha256 of the file's UTF-8 bytes with trailing newlines stripped". The editor drops trailing newlines, so every hash, before and after a paste, strips them.
- screens[]: one entry per screen, in order.
  - screen: its number, from 1.
  - layout: {"left": [...], "right": [...]}, component names top to bottom. This is the only place position is set.
  - components[]: in paste order, producers before readers (generators, checkers, other notes, buttons, feedback, then controllers). Each is {"name", "label", "cl", "sha256"}.
    - label is the exact component-panel label: "Note", "Math Response", "Action Button" or "Multiple Choice".
  - mcOptions: for each Multiple Choice, {"count", "text": [...], "explain": false}. explain false means clear "Ask student to explain their answer", which is checked by default.
  - testSwitches[]: lines changed for Student Preview only. Each is {"component", "line", "testLine", "testSha256", "shipSha256"}. line and testLine are whole lines: match them as whole lines, because the same text can also appear inside conditions. The ship hash must match again before publishing.
  - tests[]: {"id", "switches": [...], "do", "expect"}, in plain words. A test reads each problem from the screen, because each preview session draws new problems.

## Worked example (excerpt)

From the Radicals to Powers build: one screen, 38 components, six rounds. This excerpt shows Round 1 and the two right-column components; a real manifest lists every component.

```json
{
 "schema": "build-manifest/0.1",
 "title": "Radicals to Powers — 6 Rounds",
 "target": {"mode": "new"},
 "clDir": "cl/",
 "hashRule": "sha256 of the file's UTF-8 bytes with trailing newlines stripped",
 "screens": [{
  "screen": 1,
  "layout": {
   "left": ["s0r1N", "s0r1M", "s0r1B", "s0r1FeedN"],
   "right": ["s0TrackN", "s0RoundSel"]
  },
  "components": [
   {"name": "s0r1N", "label": "Note", "cl": "cl/s0r1N.cl", "sha256": "512d2e7632dbb1e206ccaa188e5558f2356070001ff6554ccc0c9654910312a3"},
   {"name": "s0r1M", "label": "Math Response", "cl": "cl/s0r1M.cl", "sha256": "af90dfc7df2c640dcd9e08483943c0d734aba5f04a8cb7c29997adc4504c3620"},
   {"name": "s0r1B", "label": "Action Button", "cl": "cl/s0r1B.cl", "sha256": "3b8a71ba2f60042588222b324d771f39b79cd12130294425fa58c123440678e3"},
   {"name": "s0r1FeedN", "label": "Note", "cl": "cl/s0r1FeedN.cl", "sha256": "6b3ab1ca752c59f2cbad787a229b5a6fc9de773e183f9a7fe46c0ab9e6a693fc"},
   {"name": "s0TrackN", "label": "Note", "cl": "cl/s0TrackN.cl", "sha256": "fc66dea7a916dc630de72859e13a9a8b652e02fb3b844233bde6d6cab0a32b85"},
   {"name": "s0RoundSel", "label": "Multiple Choice", "cl": "cl/s0RoundSel.cl", "sha256": "f1ac55baa39063693acaff4aab2a3db375bfc467d2a230478171e4d032c9c421"}
  ],
  "mcOptions": {"s0RoundSel": {"count": 6, "text": ["Round 1", "Round 2", "Round 3", "Round 4", "Round 5", "Round 6"], "explain": false}},
  "testSwitches": [{"component": "s0TrackN", "line": "testOpenAll = 0", "testLine": "testOpenAll = 1",
   "testSha256": "a90a217202f23e3d5fbd21eda6f178727b8f1b70abf9839b957e32aecc71cabf",
   "shipSha256": "fc66dea7a916dc630de72859e13a9a8b652e02fb3b844233bde6d6cab0a32b85"}],
  "tests": [
   {"id": "T1", "switches": [], "do": "Play Round 1 as shipped to 3 of 3.", "expect": "Round 2 unlocks; Rounds 3 to 6 stay locked."}
  ]
 }]
}
```

In this build the Multiple Choice's typed option text only creates the six options: its script's choiceContent sets what students see.
