# Notes for Claude

A static math site for one student and one teacher. The README explains the parts.

- Never change `sheets/`: those weeks are already printed. Never delete `logins.json` or the `student-data` branch.
- This repository can be public. Never put a name, score, answer key or scan on `main`, and never put a name or an email on `student-data`.
- Run `npm test` before every pull request.
- Week names in saved data are `j1`, `j2`, `w3`, `j4` … `j13`; `w1` and `w2` are from November. Never rename one, and never change how a question or packet is built once he has used it: add new templates at the end of a list. Both would break saved answers and printed keys.
- Packets in `packets/` have no names and no answers. Their keys go on `student-data` with a `week` file (see the README).

## Write a weekly report

1. `node tools/report.mjs weeks` lists the weeks. `node tools/report.mjs facts 2027-02-06` prints the facts, the format and the writing rules. Any day in the week works.
2. Write a report file outside the repository. Use only the facts, and check every number against them. Explain what the mistakes have in common and what to teach next, in plain words that fit on a printed page.
3. `node tools/report.mjs add report.json --dry` checks it. The same line without `--dry` saves it to `student-data`. The site shows it within about two minutes, or right away when the page is opened again.

Use `add` for marks, scores and profiles too. The README has each format. In marks, `skills` names only the skills where points were lost, because daily practice is chosen from them.

The file can hold one report or a list of them. Keep the ids the same when you rewrite something, and do not change writing whose `by` is `Teacher` unless the teacher asks.
