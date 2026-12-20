# Activitect: CL for Desmos & Amplify

Build custom activities in Amplify Classroom (formerly Desmos Classroom) with help from Claude. Describe the activity you want in ordinary words: what you're teaching and how students should work through it. Activitect plans the screens and components, writes the Computation Layer (CL) code for each one, and tells you how to test every step in the activity builder.

Activitect is an independent project by Aaron Veek, not affiliated with, endorsed by or sponsored by Desmos, Amplify or Anthropic.

It draws on a curated, read-only knowledge base of CL patterns, conventions and known pitfalls, and reproduces CL from it exactly. Anything it composes beyond a verified pattern is labeled unverified, with what to check. You don't need to know CL. If you'd like to test as you go, ask it to give you one component at a time.

It can help with multiple choice, numeric and math input with equivalence checking, tables, graphs, choice grids, feedback and hints, randomized practice, rounds and levels, timed phases, and progress tracking across screens.

## What's in the plugin

- **Skill `cl-build-assistant`**: how Claude plans a build, when it looks things up in the knowledge base, and how it labels anything it adapts or composes.
- **Skill `build-in-amplify`**: when Claude in Chrome is connected and you choose it, builds the finished plan in your own Amplify Classroom account, in the same chat. It adds and names the components, pastes the CL exactly as written, checks every script after a fresh load and runs the plan's tests in Student Preview. It asks before publishing, and it never assigns or shares an activity or opens a class or student work.
- **Connector `activitect`** at `https://cl-drive-backend.vercel.app/api/mcp/public`: five read-only tools (List KB index, Search KB, Get KB entry, Read exemplar doc, List KB folder). No account or sign-in.

## Getting started

Start a chat and describe the activity you want to build. There is nothing to sign in to. For an activity with more than one screen or more than 8 components, it first shows a short plan and asks whether to go ahead. If Claude in Chrome is connected, it also offers to build the activity in your Amplify Classroom account; otherwise it gives you the code to paste.

## Example prompts

- Build one SBAC-style practice slide: three rounds of randomized problems with a streak counter, then a locked mixed round.
- Build a Tower of Hanoi activity: three pegs, students click to move disks, and it counts moves and says when they've solved it.
- My CL sets r = randomGenerator() and then uses r.randomInt(1,10), and it doesn't work. Why?
- How does the builder work under the hood?
- How do I make a summary slide that shows each student's progress from the earlier practice slides?

## What it sends and stores

The connector runs no code on your computer. When Claude uses the connector, the server receives only what each tool call carries: search terms, knowledge-base entry IDs and document names. It never receives your conversation, your name or your account details, and it stores nothing from your requests. Its hosting provider, Vercel, keeps a technical log of each request for up to 30 days. If you choose the Amplify build, Claude works through Claude in Chrome in a tab of your own browser: it runs small helper scripts in that tab to add the components and paste the CL, and what it reads there becomes part of your conversation with Claude, which Anthropic handles under its own privacy policy. The connector receives none of it. At the end of a session Claude may offer an optional feedback form (Google Forms, https://docs.google.com/forms/d/1uDQldCtQ0CSChduDnyrEulgEiTAU33anNyjXLfvBiLo/viewform); nothing reaches it unless you open it and submit it yourself. Details are in [PRIVACY.md](PRIVACY.md).

## Limits

Claude can't see or change your Desmos or Amplify account unless you choose the Amplify build, and then it works only in the activity it builds, in a tab you can watch. Otherwise you paste the code into the activity builder yourself. Preview and test every activity before students use it. Terms of use are in [TERMS.md](TERMS.md).

## Support

Email aaronveek@gmail.com, or use the support page: https://cl-drive-backend.vercel.app/support

Every activity and pattern in the knowledge base comes from activities the author built.
