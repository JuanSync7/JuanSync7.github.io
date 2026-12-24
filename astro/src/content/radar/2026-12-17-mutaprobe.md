---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "mutaprobe: a test has to fail before it counts"
summary: "mutaprobe plants small faults in the lines a change touched and reverts the change under its new tests, so a test an agent wrote has to fail at least once before its pass means anything."
date: "2026-12-17"
day: "2026-12-17"
kind: "main"
category: "software-engineering"
tags: ["agents","code","tooling"]
repo: "atul48kumar90/mutaprobe"
verdict: "study"
figure: "2026-12-17-mutaprobe"
---

```js
test('applies the discount', () => {
  const total = applyDiscount(100, 'SAVE10')
  expect(total).toBeDefined()
})
```

This test passes. It would also pass if `applyDiscount` took nothing off, or added ten, because all it asks is that something came back. A coding agent asked to add tests can write fifty of these in a minute, and the report says green.

[mutaprobe](https://github.com/atul48kumar90/mutaprobe) is a small tool that asks a different question of a test. Can it fail? It answers with a parser, a test run and an exit code, and no model is called anywhere.

## Three ways it asks

The first is a read. The tool parses the test files a change touched and looks for seventeen shapes of test that cannot notice a bug. A test with no assertion at all is one. So is an assertion that only checks a value exists, a test that swaps the very module it claims to test for a fake, an assertion the change deleted or commented out, and a newly added skip. Nothing runs, and its author puts this step under a tenth of a second.

The second is mutation testing, an old idea with a plain core. Break the code on purpose in one small way, run the tests, and see whether any of them fail. A planted fault is called a mutant. A mutant the tests catch is killed, and one they miss has survived. mutaprobe plants faults only in the lines the change touched, such as a check forced to always pass, a dropped error or a `<` turned into `<=`. The slow part of this is usually starting the test runner again for every mutant. Here every mutant is written into the code once, each behind a switch. The runner starts once, and one switch is turned on at a time.

The third it calls prove-red. It puts the code back as it was before the change, in a scratch copy, keeps the new tests and runs them. A new test should fail there, since the thing it tests was missing or broken.

| New test on the new code | Same test on the old code | Verdict |
|---|---|---|
| passes | fails on an assertion | catches |
| passes | passes | not differential |
| passes | cannot even load | build only, not proof |
| fails | anything | broken |

## A bird that can fall

Coal miners carried a canary underground because the bird reacts to carbon monoxide well before a person feels anything. When it swayed or dropped off its perch, the men walked out. The bird was worth carrying for one reason. It could fall. A painted wooden canary would sit on its perch in any air, looking fine, right up to the end of the shift.

A test is a canary for a codebase. A green run says the bird is still on its perch, and that tells you something only if the bird is alive. mutaprobe brings a little bad air to the cage on purpose and watches. Its static read is a look to see whether the bird is made of wood.

The tool turns the same doubt on itself. Along with the real mutants it runs one that changes nothing. If the tests kill that one, the harness is failing on its own, and the whole run is declared void with its own exit code instead of a score. A kill is also run a second time, and one that does not repeat is reported as flaky.

## What could and could not be confirmed

The project was four days old at its last push, with 51 commits from one author, seven tagged versions and 3 stars. The speed claims come from its own benchmark on a four-file sample. Its front page says it was tried on more than 100 open-source repositories in one line and on 50 in another. What I could confirm is narrower. The two fixes it says it sent to other projects, for tests that passed while asserting nothing, are both there and merged.

One limit comes from its own plan. A test for a brand-new file fails on the old code only because the file is missing. That is the build-only row, and that row fails the check. The setup command can also write hooks into the folders of five coding agents, and anything that installs itself there deserves a read first. Stars measure attention, not quality.

## Where I stand

My loop is test first. Write the test, watch it fail, implement, pass. An agent that writes the code and its tests in one go can skip the second step, and prove-red is that step done afterwards by a machine. I would also rather have a loud crash than a failure nobody can see, and a hollow test is the second kind.

What I can't tell from reading is how it behaves on real work. If most of an agent's change is new files, does the red proof say anything, or does it fail every time? How many surviving mutants are faults no user could ever notice, and how long before I stop reading them? And what happens when an agent learns to write a hollow test in an eighteenth shape?

Verdict: study.

## Also on the radar

- [AmerAlali/mutdiff](https://github.com/AmerAlali/mutdiff), the same idea across twelve languages, which edits files in place and restores them afterwards. Study.
- [an80sPWNstar/homer-loop](https://github.com/an80sPWNstar/homer-loop), a Stop hook that sends a reply back when it finds a blank cell or a "should work". Study.
- [Sh0oya/agent-secrets-hooks](https://github.com/Sh0oya/agent-secrets-hooks), hooks that show an agent the names of environment variables and never the values. Study.
- [ibrahim-bayer/claude-code-token-optimization-by-tool-call](https://github.com/ibrahim-bayer/claude-code-token-optimization-by-tool-call), one line for a passing command and only the error lines for a failing one, with honest numbers. Study.
- [himanshu5trpth/test-the-tests](https://github.com/himanshu5trpth/test-the-tests), a Python mutation tester with no dependencies, packaged as an agent skill. Watch.
- [carlosmachel/examen](https://github.com/carlosmachel/examen), a state machine around a coding agent with real build and test gates, for one language stack. Watch.
- [runtypelabs/rsim](https://github.com/runtypelabs/rsim), replay of recorded agent conversations against a changed prompt, recorded through a proxy that sees everything. Watch.
- [papapitufo/atlas](https://github.com/papapitufo/atlas), a codebase as nested boxes with what each agent turn changed, which needs a security review before use like any plugin. Watch.
- [warpdotdev/open-factory-spec](https://github.com/warpdotdev/open-factory-spec), a vendor's file format for a team's agents, workflows and evaluation. Watch.
