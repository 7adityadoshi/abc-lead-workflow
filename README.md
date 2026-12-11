# ABC lead generation, working prototype

The redesigned lead generation process from the AI in Business assignment, built as the thing itself rather than a description of it.

Four roles sign into their own workspace: Marketing Analyst, Marketing Manager, Data Quality Specialist and Sales Representative. A lead moves through discovery, de-duplication, shortlisting, sourcing, scoring, verification and release, and only then reaches the Sales view.

## What the build enforces

- Two scores per record: a rule score against the ten selection rules, and a confidence score from how many sources agree.
- A source on every field. A field with no source stays blank and flags; nothing is guessed.
- Two human gates. The specialist signs the record off, the manager signs the batch off, and the release action refuses a record with a blank field, an unsourced field, or a missing stamp.
- Exception E1. A duplicate is held on entry, shown side by side with the source of each field, and needs a named decision: merge, keep separate, or drop.
- An audit log of every state change, with who did it and when.

## Data

Seeded from the assignment pack: the eight sample research records of Supporting Document 4 and the fifteen-row lead tracker of 09 November 2026 in Supporting Document 5, left exactly as the pack has them, including the seven past-due follow-up dates, the five live leads with no date, and L012 sitting at Approved on 75 employees.

Discovery and enrichment read a directory index bundled in `data.js` so every run is repeatable and every candidate can be checked. In production those two steps would search live directories.

## Running it

Open `index.html`. No build step and no dependencies. State is kept in the browser's local storage; "Reset to 09 November" puts the master list back to the pack.

## Group 2

Chirag Patil, Abhinav S, Rishil Gupta, Riju Tyagi, Aditya Doshi, Baibhav Rampuria
