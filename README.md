# donteventry.me

A math site for one student and one teacher: lessons, practice, printed sheets, a test report and progress graphs. It covers Grade 6 math and the start of Grade 7.

It is plain HTML, CSS and JavaScript. There is no server and no build step. GitHub Pages publishes the `main` branch.

## Where things are saved

| What | Where | Published on the website |
| --- | --- | --- |
| The site | `main` | Yes |
| The locked logins | `logins.json` on `main` | Yes |
| Answers, scores, test marks and scans | `student-data` branch | No |

- The site creates `logins.json` and the `student-data` branch the first time it is set up. **Do not delete either one.**
- A Pages website stays public even when its repository is private. Never put names, scores, scans or answer keys on `main`.
- `logins.json` holds a GitHub key that is locked with the two passwords (PBKDF2 with 600,000 rounds, then AES-GCM). Anyone can download it, so both passwords need to be long.
- Each device keeps its own copy of the work and saves it to GitHub about 15 seconds after a change. It works offline and catches up later.

## Set up

1. Open the site and press **Set up the site**.
2. Follow the steps to make a GitHub key. It should reach only this repository, with **Contents: Read and write**.
3. Choose the two logins. They start working on other devices after about two minutes.
4. To bring in earlier work, open **Settings** and import the file.

When the key expires, sign in as the teacher and go to **Settings > GitHub key > Replace the key**. Until then, new work stays on each device.

## Change the content

| To change | Edit |
| --- | --- |
| Weeks and their order | `app/content/course.js` |
| Lessons | `app/content/lessons.js` |
| Practice questions | `app/math/q-*.js` |
| Printed sheets for weeks 4 to 12 | `app/content/sheets.js` |
| The practice test map | `app/content/test.js` |

The PDFs in `sheets/` are the printed sheets for weeks 1 to 3. They must stay exactly as they are, and a test checks that.

## Import a graded test

**Tests > Import marks** takes a file like this. `node tools/report.mjs add <file>` takes it too. `cause` is `teach`, `directions` or `slip`. `image` is optional.

```json
{
  "type": "marks",
  "date": "2027-01-05",
  "marks": [
    {
      "q": 25,
      "score": 2,
      "said": "x = 4",
      "right": "x = 6",
      "causes": [{ "cause": "slip", "points": 1, "note": "24 ÷ 4 is 6." }],
      "skills": ["one-step"],
      "image": "data:image/png;base64,..."
    }
  ]
}
```

## Weekly reports

**Reports** in the teacher portal has one report for each week, Saturday to Friday. It combines online practice, paper scores and the practice test. **Print or save as PDF** uses the browser's print window. **Edit** adds writing and moves, hides or renames parts.

Claude can write on a report in two ways:

- **With this repository:** run `node tools/report.mjs facts <date>`, write a report file, and run `node tools/report.mjs add <file>`. It saves to `data/reports.json` on `student-data`, and the site picks it up.
- **In any chat:** open a report and press **Ask Claude**. Copy the week, paste it into the chat, then paste the answer back.

```json
{
  "type": "report",
  "week": "2027-02-06",
  "title": "A headline for the week",
  "write": [
    { "id": "summary", "title": "Summary", "text": "Text with **bold**, {3/4} and\n- lists", "after": "top" },
    { "id": "retry", "title": "Two tries", "text": "", "after": "paper", "bars": [{ "name": "First try", "value": 57 }] }
  ],
  "hide": ["mistakes"],
  "remove": ["old-note"]
}
```

`week` is a Saturday. `after` and `hide` use `top`, `numbers`, `days`, `paper`, `test`, `skills`, `mistakes` and `next`. `order` takes a full list of those names and writing ids. `bars` go from 0 to 100, and `table` takes `cols` and `rows`. An `id` that is used again replaces the earlier writing.

## Student profile

**Profile** in the teacher portal shows what is solid, what is missing and what to teach next. The words come from a file like this. The scores, levels and progress on each gap are worked out from the newest marks and answers. Import it under **Tests > Import marks**, or run `node tools/report.mjs add <file>`.

```json
{
  "type": "profile",
  "date": "2027-01-05",
  "title": "After Part 1 of the practice test",
  "headline": "The main finding, in two or three sentences.",
  "placement": { "name": "ALEKS", "date": "2027-01-02", "mastered": 200, "learned": 10, "remaining": 150 },
  "areas": [{ "name": "Fraction word problems", "questions": [12, 13] }],
  "strengths": [{ "text": "Orders fractions and decimals", "questions": [11] }],
  "findings": [{ "title": "A short heading", "text": "What the marks show." }],
  "sessions": [{ "name": "The next lesson", "questions": [13], "practice": [["A question", "its answer"]] }],
  "habits": [{ "text": "Leaves fractions unsimplified", "tip": "Check the last line." }],
  "gaps": [{ "name": "Percent of what is left", "questions": [13], "evidence": "…", "teach": "…", "skills": ["frac-mul"], "level": 2, "practice": [["A question with {1/2}", "its answer"]] }]
}
```

Gaps are listed in the order to teach them. A gap closes after 5 of the last 6 online answers on its skills, at its level or harder, are right. A new date keeps the earlier profile too.

## Run it on your computer

```sh
npm start   # http://localhost:8080
npm test    # needs Node 20 or later
```

**Look around with made-up data** on the login page shows both sides without a login.
