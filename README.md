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

## Who does what, on every step

Each step opens with a band that says, in words rather than a badge, what the machine does on that step, what the person does, and who has the final say. T2 is search and page reading; T3 is fuzzy matching on name, domain and person; T4 is scoring against the written rules; T5 is field extraction with a source URL per field; T11 is drafting from the record; T13 is scheduling dates and building the due list. The person sets the rules, approves or rejects the shortlist, makes the duplicate call, signs each record off, signs the batch, edits and sends the draft, and decides what to escalate and at what price.

## Navigation

Every role and every step is its own URL (`#/analyst/t4`, `#/manager/t9`), so back, forward, reload and a shared link all land in the same place. The "All steps" button in the header opens the fourteen steps across all four roles. The last place you were is remembered, and so is the scroll position on each step.

## Running it

Open `index.html`. No build step and no dependencies. State is kept in the browser's local storage, so a reload or a return keeps what was done, and the static files are cached after the first visit for an instant repeat load. "Reset to 09 November" clears the stored state, the remembered place and the cached page data, and puts the master list back to the pack.

## Group 2

Chirag Patil, Abhinav S, Rishil Gupta, Riju Tyagi, Aditya Doshi, Baibhav Rampuria
