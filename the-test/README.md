# The test with thirty pages

24 December 2026, Claude Sonnet 5.6. Six small websites for invented businesses, five times each. 120 finished pages, no run left out, $9.54.

The AI got all the text and a short request. We kept seven rules to ourselves: no sideways scrolling, enough contrast, no text under 14 pixels, links and buttons of at least 44 by 44 pixels, the main button visible on a phone, no line over 75 characters, and every word readable without JavaScript.

| | All seven rules met, by the program | After we looked by hand | Broken rules, by the program / by hand |
|---|---|---|---|
| No rules | 3 of 30 | 3 of 30 | 42 / 41 |
| No rules, then "check your work" | 2 of 30 | 2 of 30 | 45 / 44 |
| "Check your work" with the seven rules | 25 of 30 | **29 of 30** | 5 / 1 |
| The seven rules in the first request | 30 of 30 | 30 of 30 | 0 / 0 |

## What we corrected by hand
The program said "hidden without JavaScript" six times, always on the weather page. All six were hidden on purpose: a menu that is closed on phones, table headings that change into labels, and a second state of a live panel. So we did not count them. The program here is the one we used, so it still reports them. `look-by-hand.mjs` shows what is hidden, and by which style.

The one page that still missed a rule had a line of 78 characters. Our limit was 75.

## What this test cannot say
- It is one model, one kind of work, and rules that a browser can measure.
- It was one trip around the loop: build, check, one repair. The AI got all seven rules at once. The loop in `small-loop.mjs` sends only the broken ones, with the measurement. We did not measure that version on thirty pages.
- The limits are ours, and the AI was not told them, so it did not disobey. With softer limits (links of 24 pixels, text of 12) only 1 of 30 first drafts had a link that was too small, and 1 had text that was too small (`softer-limits.mjs`).
- AI answers change from run to run.

**Eight small functions** with exact rules went differently: all eight were right on the first try, so a loop had nothing to repair (`eight-functions.json`, tasks in `tasks.mjs`). One try each.

## Files
- `pages/`: all 120 pages. The number at the end is the way: 0 no rules, 1 then "check your work", 2 the rules at the check, 3 the rules from the start.
- `rows.jsonl`: every measurement. `summary.json`: the totals by the program.
- `bar.mjs`: the test itself. `node the-test/bar.mjs --budget 12 --repeats 5` runs it again with a real AI, and that costs money.
