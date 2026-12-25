# An AI loop that knows when it is done

The code, the checks and all the numbers from the video by [Built by Aliz](https://www.youtube.com/@builtbyalizz).

**Build → Check → Send back → Repair → Stop.** The loop is one function with twelve lines, in [small-loop.mjs](small-loop.mjs). You can copy it. The check is the part you write yourself, because AI can meet your standard but it cannot guess it.

## See it go around (free)

You need [Node](https://nodejs.org) 24.2 or newer, and Google Chrome.

```bash
npm install
npm start      # plays back a real page from our test: 3 problems, one repair, nothing wrong
npm test       # proves the loop and the checks. No AI is called
```

## Let a real AI build something (this costs money)

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
node start.mjs --budget 1 "Build a one-page website for a small bakery"
```

`--budget 1` means: no new call after one dollar. A call that has already started is still finished and paid. In our test one answer cost about 8 cents.

## Make it yours

1. Answer the five questions in [my-rules.md](my-rules.md). Start with three rules, taken from the last three things you corrected by hand.
2. Write a check: a function that gives back a list of problems. An empty list means the work is right.
3. Put it behind the word `check` in [start.mjs](start.mjs).
4. Test your check before you trust it. Break a good example on purpose, one mistake at a time. The check must notice each one, and stay quiet on the good one.
5. Put the same rules in your first request. In our test that worked on 30 of 30 pages.

| File | What it does |
|---|---|
| [small-loop.mjs](small-loop.mjs) | The loop |
| [check-links.mjs](check-links.mjs) | A small check: is every link and button at least 44 pixels tall? |
| [check-email.mjs](check-email.mjs) | The same idea for an email: length, price without a date, refunds |
| [browser.mjs](browser.mjs) | The big check from the test, eleven rules on five screens |
| [test.mjs](test.mjs) | Breaks a good page in twelve ways and shows that the check notices |
| [stop-hook.mjs](stop-hook.mjs), [settings.example.json](settings.example.json) | The check inside Claude Code |

## Inside Claude Code

Copy `settings.example.json` to `.claude/settings.json` in your project and put the full path of `stop-hook.mjs` in it. When the agent wants to finish, the check runs on `index.html`. Exit code 2 means: not yet. ([Claude Code hooks](https://code.claude.com/docs/en/hooks))

We tried this once, on one page: 3 problems, 2 changed lines of CSS, 18 seconds. The page before and after is in [claude-code](claude-code).

With another agent, write it in the instructions: *After every change, run this check. Repair only what it reports. After three tries, stop and tell me.*

## Our numbers

Six small websites, each built five times. How many of the 30 pages met all seven rules?

| | Pages |
|---|---|
| First draft, no rules | 3 of 30 |
| Then "check your work carefully and fix anything that is wrong" | 2 of 30 |
| The same sentence, with seven written rules under it | 29 of 30 |
| The seven rules already in the first request | 30 of 30 |

What was measured, what we corrected by hand, and what this test cannot say: [the-test](the-test).

The code is free to use (MIT). The businesses on the test pages are invented.
