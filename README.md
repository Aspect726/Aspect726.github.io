# donteventry.me

A math site for one student and one teacher: a 13-week curriculum, lessons, practice, printed packets, a test report and progress graphs. It covers Grade 6 math and the start of Grade 7.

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
| Packets and tests that the site builds | `app/content/sheets.js` |
| Packet rules: due, owed, missed, the note to Mom | `app/packets.js` |
| The practice test map | `app/content/test.js` |

## The teacher's pages

**Weeks** is the home page: this week, one row for each day, with all 13 weeks across the top. **Progress** holds the graphs, profile, tests, reports and Ready for April. **Lessons** holds every lesson and the sheet maker. **Settings** holds the start date, packet rules, prizes and logins.

## The 13 weeks

The course starts on Saturday, January 2, 2027 and ends before April 1. A week runs from Saturday to Friday. Saturday and Sunday are lessons, Monday to Thursday are packets, and Friday is a test.

- Each week has a short name in the saved data: `j1`, `j2`, `w3`, `j4` … `j13`. Day 0 is Saturday and day 6 is Friday, so `j1d2` is Monday of week 1.
- Week 1 uses the finished PDFs in `packets/`. Week 3 uses its printed sheets in `sheets/`. The site builds every other packet, and the same week and version always give the same questions.
- `w1` and `w2` are the two weeks from November. They stay under **From November** with their old scores.
- The PDFs in `sheets/` are already printed. They must stay exactly as they are, and a test checks that.
- To take a week off, open the week, then **Skills, slides link, notes and week off**, and press **Take a week off first**.

### Packets

1. A packet is due by the end of its day. The student presses **I finished it** after four checks.
2. The next day, the teacher's Weeks page asks about a packet that is not finished: **He missed it**, **Done on time** or **Sick or away**. Nothing costs points until the teacher answers.
3. A miss takes away 1 point. The packet stays owed and comes first the next day. Finishing late does not give the point back.
4. After two misses in one week, the Weeks page has a short note to Mom to copy. The site never sends it. **Settings > Packets** changes both numbers.
5. When the teacher adds a score, the question numbers he missed choose the skills for the next Fix-up parts.

**Progress > Ready for April** shows every unit, and how well he knows each skill now.

### Fresh start

**Settings > Fresh start** sets stars, points, practice and progress back to zero from a date (`fresh` in the `settings` row). Nothing is deleted. Earlier scores stay in the Profile, earlier weeks stay in Reports, and the practice test still chooses the Fix-up skills. The same panel undoes it.

### Add slides and answer keys

Keys for the finished PDFs are saved with his work, not on `main`. `node tools/report.mjs add <file>` takes this, and so does **Settings > Import a file**. `keys` uses the day numbers, and every part is optional except `week`. `slides` opens from the **Slides** buttons on Saturday and Sunday. `sunday` is the number of the slide where Sunday’s lesson starts.

```json
{ "type": "week", "week": "j1", "slides": "https://…", "sunday": 30, "keys": { "2": ["1. {1/2}", "2. 15 cups"] } }
```

## Import a graded test

**Progress > Tests and scores > Import marks** takes a file like this. `node tools/report.mjs add <file>` takes it too. `cause` is `teach`, `directions` or `slip`. `image` is optional.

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

**Progress > Weekly reports** in the teacher portal has one report for each week, Saturday to Friday. It combines online practice, paper scores and the practice test. **Print or save as PDF** uses the browser's print window. **Edit** adds writing and moves, hides or renames parts.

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

**Progress > Profile** in the teacher portal shows what is solid, what is missing and what to teach next. The words come from a file like this. The scores, levels and progress on each gap are worked out from the newest marks and answers. Import it under **Progress > Tests and scores > Import marks**, or run `node tools/report.mjs add <file>`.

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
