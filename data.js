/* Data for the ABC lead generation prototype.
   Everything in this file comes from the assignment pack:
   Supporting Document 3 (guidelines), 4 (sample research records),
   5 (lead tracker of 09 November 2026) and 6 (notes from the people involved).
   The directory index below is the set of companies the discovery step can see. */

const ABC = {};

ABC.asOf = "2026-11-09";

ABC.rules = {
  sectors: ["Manufacturing", "Automotive", "Pharmaceuticals", "Real Estate", "Retail"],
  minEmployees: 200,
  sizeRule: "More than 200 employees",
  presence: { india: true, website: true, operating: true },
  roles: [
    "Head of Human Resources",
    "Head of Operations",
    "Head of Information Technology",
    "CIO or CTO",
    "Business Unit Head",
    "Head of Learning and Development"
  ],
  setBy: "Pack default, Supporting Document 3",
  setAt: "2026-11-09T09:00:00+05:30"
};

/* The pack's own wording for the ten fields a lead needs before it reaches Sales. */
ABC.requiredFields = [
  { key: "name", label: "Company name" },
  { key: "sector", label: "Sector" },
  { key: "location", label: "Location" },
  { key: "website", label: "Website" },
  { key: "employees", label: "Approximate employee size" },
  { key: "contact", label: "Decision-maker name" },
  { key: "role", label: "Job title" },
  { key: "email", label: "Business email" },
  { key: "phone", label: "Telephone number", optional: true },
  { key: "source", label: "Source used" }
];

ABC.sectorAlias = { "Pharma": "Pharmaceuticals", "Pharmaceutical": "Pharmaceuticals", "Real estate": "Real Estate" };

ABC.roleAlias = {
  "Head HR": "Head of Human Resources",
  "HR Head": "Head of Human Resources",
  "Head of HR": "Head of Human Resources",
  "Head Operations": "Head of Operations",
  "Operations Head": "Head of Operations",
  "L&D Head": "Head of Learning and Development",
  "Head L&D": "Head of Learning and Development",
  "Head IT": "Head of Information Technology",
  "CIO": "CIO or CTO",
  "CTO": "CIO or CTO"
};

ABC.quotes = {
  analyst: [
    "I normally start with online directories and company websites. Sometimes I find good information quickly. Sometimes I spend 15 or 20 minutes on one company.",
    "The manager may reject companies after I have already done some research, so some of that work gets wasted.",
    "When a checked sheet comes back, I sometimes need to compare it with my original file."
  ],
  specialist: [
    "Many records are incomplete. Sometimes the company details are correct, but the person has changed roles.",
    "I spend a lot of time checking the same basic details across different websites.",
    "Sometimes the same company appears more than once with slightly different names."
  ],
  manager: [
    "I mainly want to know why a company fits our target and whether we have enough reliable information before Sales contacts it.",
    "When I am travelling, lists may wait for me to review them.",
    "I sometimes receive a full spreadsheet when I only need to review a smaller number of records."
  ],
  sales: [
    "Sometimes the person has moved or the email does not work.",
    "Following up is difficult when I have several prospects at different stages.",
    "If I forget to update the spreadsheet after a call, Marketing does not know the latest position."
  ]
};

/* The fourteen steps of the redesigned process, section 2.3 of the document. */
ABC.steps = [
  { id: "T1", lane: "manager", laneName: "Marketing Manager", step: "Set the target rules for the quarter", who: "Human",
    machine: "No machine work on this step. The rules are saved and versioned, and every later score in T4 and T6 is arithmetic against what is saved here",
    human: "Sets the sectors, company sizes, job titles and exclusions for the quarter",
    finalWho: "The person", finalNote: "A rule the machine wrote could always be argued with. The manager answers for what ABC sells into.",
    why: "This decides what ABC sells into. No data source can make that call.", fixes: "F3" },
  { id: "T2", lane: "analyst", laneName: "Marketing Analyst", step: "Run discovery for one sector", who: "AI",
    machine: "Search and page reading: queries the directory index, opens each company page, takes the name, sector, size and website, and stores the URL it read",
    human: "Chooses which sector to work next",
    finalWho: "The person", finalNote: "On where to spend effort. The reading itself is the machine's.",
    why: "Searching is repetitive and fast for a machine; where to spend effort is the analyst's call.", fixes: "F2" },
  { id: "T3", lane: "analyst", laneName: "Marketing Analyst", step: "De-duplicate the candidates", who: "AI",
    machine: "Fuzzy matching on three keys: company name with the suffix stripped and edit distance compared, web domain, and the contact person's email domain",
    human: "Nothing on a clear match. An ambiguous match is never decided here: it is held and goes to T7 for a named call",
    finalWho: "The machine", finalNote: "Inside a written rule: an exact match is dropped, a same-domain match is never dropped and is held.",
    why: "String matching is exactly what people get wrong by eye.", fixes: "F5" },
  { id: "T4", lane: "analyst", laneName: "Marketing Analyst", step: "Shortlist the candidates", who: "Human with AI",
    machine: "Scores each company against the saved rules, one point per rule, and names the rule that failed",
    human: "Approves or rejects each company on the shortlist",
    finalWho: "The person", finalNote: "The score is shown so the decision can be argued with, but the analyst owns the list he sends up.",
    why: "Fit is a judgement, and the analyst owns the list he sends up.", fixes: "F2, F3" },
  { id: "T5", lane: "analyst", laneName: "Marketing Analyst", step: "Pull company facts and sources", who: "AI",
    machine: "Field extraction: reads the company page and the directory, fills sector, size, location, phone and contact, and captures a source URL against each field separately",
    human: "Checks a field that could not be sourced or looks wrong. A field with no source stays blank and fails the gate rather than carrying a guess",
    finalWho: "The machine", finalNote: "On what the page says. The person on what to do when a source is missing or wrong.",
    why: "Reading and typing across many sites is the slowest, most mechanical part of the job.", fixes: "F4, F7" },
  { id: "T6", lane: "specialist", laneName: "Data Quality Specialist", step: "Score and route each record", who: "AI",
    machine: "Arithmetic against written rules: a rule score out of 100, a confidence score from the number of independent sources, and a route from fixed thresholds",
    human: "Nothing on the score. The specialist can send any record to the exception queue by hand",
    finalWho: "The machine", finalNote: "A score is arithmetic and the route follows the threshold, so no name is recorded against it.",
    why: "This is arithmetic against a written rule, not judgement.", fixes: "F3" },
  { id: "T7", lane: "analyst", laneName: "Marketing Analyst", step: "Resolve the exceptions", who: "Human with AI",
    machine: "Shows both records side by side with the source of every field, and proposes the merge field by field",
    human: "Merges, keeps separate, or drops",
    finalWho: "The person", finalNote: "A wrong merge loses a lead and puts two reps on one client, so E1 requires a name.",
    why: "A wrong merge loses a real lead and can put two reps on one client.", fixes: "F5" },
  { id: "T8", lane: "specialist", laneName: "Data Quality Specialist", step: "Verify what matters", who: "Human with AI",
    machine: "Pattern checks on email and phone format, a duplicate-domain lookup, and a flag on every field it could not confirm",
    human: "Signs the record off as verified",
    finalWho: "The person", finalNote: "The signature is what makes a record releasable. The machine cannot give it.",
    why: "The guidelines require a person to say the contact can reasonably be checked.", fixes: "F4, F7" },
  { id: "T9", lane: "manager", laneName: "Marketing Manager", step: "Release verified leads to Sales", who: "Human with AI",
    machine: "Lists only records that carry the specialist's signature, with the fit reason attached to each",
    human: "Signs the batch and releases it to Sales",
    finalWho: "The person", finalNote: "The manager answers for the pipeline Sales works.",
    why: "The manager answers for the pipeline that Sales works.", fixes: "F1, F3" },
  { id: "T10", lane: "sales", laneName: "Sales Representative", step: "Publish to the Sales view", who: "System",
    machine: "Moves the row into the Sales view and stamps the date. No email and no manual handover",
    human: "Nothing",
    finalWho: "The machine", finalNote: "Inside the release the manager signed. There is no step here for a person to forget.",
    why: "A notification is a system job; a person doing it is a delay.", fixes: "F8" },
  { id: "T11", lane: "sales", laneName: "Sales Representative", step: "Draft and send the first contact", who: "Human with AI",
    machine: "Drafts the email from the record: the contact's name and role, the reason the company fits, and the opening line",
    human: "Edits the draft and sends it",
    finalWho: "The person", finalNote: "Every word is theirs once they send it. ABC speaks in one voice and a person signs it.",
    why: "The first contact is the relationship. ABC speaks in one voice and a person signs it.", fixes: "F8" },
  { id: "T12", lane: "sales", laneName: "Sales Representative", step: "Log the outcome of the call", who: "Human",
    machine: "Transcribes a short voice note and fills the outcome fields from it, for the rep to correct",
    human: "Records what the outcome actually was",
    finalWho: "The person", finalNote: "Only the person who had the conversation knows what was said.",
    why: "Only the person who had the conversation knows what was said.", fixes: "F8" },
  { id: "T13", lane: "sales", laneName: "Sales Representative", step: "Work the follow-up list", who: "AI",
    machine: "Schedules the next date from the outcome, builds the daily due list from those dates, and drafts the follow-up text",
    human: "Decides whether to chase and when to push",
    finalWho: "Split", finalNote: "The machine on the arithmetic of dates, the person on the chase.",
    why: "Dates and reminders are memory work. Deciding to chase is the rep's.", fixes: "F8" },
  { id: "T14", lane: "manager", laneName: "Marketing Manager", step: "Review the week, prepare the proposal", who: "Human with AI",
    machine: "Counts the week from the master list and drafts the pipeline summary and the shape of the proposal",
    human: "Decides what to escalate, what to drop, and the scope and price",
    finalWho: "The person", finalNote: "The summary is arithmetic. The commercial call is the manager's.",
    why: "The summary is arithmetic; the commercial call is the manager's.", fixes: "F1, F8" }
];

ABC.roles = [
  { id: "analyst", name: "Marketing Analyst", steps: ["T2", "T3", "T4", "T5", "T7"],
    blurb: "Runs discovery, removes duplicates, shortlists against the rules, pulls company facts with a source on every field, and resolves the exceptions.",
    holds: "Owns the list until it reaches Sales." },
  { id: "manager", name: "Marketing Manager", steps: ["T1", "T4", "T9", "T14"],
    blurb: "Sets the quarter's rules, approves the shortlist, releases only verified records to Sales, and reviews the week with a drafted proposal.",
    holds: "Answers for the pipeline Sales works." },
  { id: "specialist", name: "Data Quality Specialist", steps: ["T6", "T8"],
    blurb: "Scores and routes every record, works the exception queue, and signs each record off. The sign-off is what makes it releasable.",
    holds: "Last check before a stranger is emailed." },
  { id: "sales", name: "Sales Representative", steps: ["T10", "T11", "T12", "T13"],
    blurb: "Works released leads only: a first contact drafted from the record, the outcome of each call, and a follow-up list that keeps its own dates.",
    holds: "The relationship and what was actually said." }
];

/* Supporting Document 4, the eight sample research records, exactly as the pack has them.
   The Source column is the pack's own: one source per record, which is fault F4. */
ABC.sampleRecords = [
  { name: "Alpha Motors", sector: "Automotive", employees: 2400, location: "Pune", contact: "R. Sharma", role: "Head HR",
    email: "r.sharma@alphamotors.example", website: "alphamotors.example", source: "Business directory" },
  { name: "Bright Retail", sector: "Retail", employees: 850, location: "Mumbai", contact: "Neha Kapoor", role: "HR Manager",
    email: "neha@brightretail.example", website: "brightretail.example", source: "Company website" },
  { name: "GreenBuild", sector: "Real Estate", employees: 320, location: "Hyderabad", contact: "Amit Rao", role: "L&D Head",
    email: "", website: "greenbuild.example", source: "Company website" },
  { name: "Prime Pharma", sector: "Pharmaceuticals", employees: 4500, location: "Ahmedabad", contact: "S. Mehta", role: "CIO",
    email: "smehta@primepharma.example", website: "primepharma.example", source: "Business directory" },
  { name: "Local Print House", sector: "Printing", employees: 75, location: "Delhi", contact: "Raj Kumar", role: "Owner",
    email: "raj@localprint.example", website: "localprint.example", source: "Online directory" },
  { name: "Alpha Motors Ltd.", sector: "Automotive", employees: 2400, location: "Pune", contact: "Rakesh Sharma", role: "Head HR",
    email: "rakesh.sharma@alphamotors.example", website: "alphamotors.example", source: "Company website" },
  { name: "Nova Manufacturing", sector: "Manufacturing", employees: 1100, location: "Chennai", contact: "Priya Nair", role: "Head Operations",
    email: "", website: "novamfg.example", source: "Industry list" },
  { name: "Style Homes", sector: "Real Estate", employees: 140, location: "Mumbai", contact: "Kavita Shah", role: "HR Head",
    email: "ks@stylehomes.example", website: "stylehomes.example", source: "Online directory" }
];

/* Supporting Document 5, the lead tracker as recorded on 09 November 2026.
   Left exactly as the pack has it, including the seven past-due dates,
   the five live leads with no date, and L012 sitting at Approved on 75 employees. */
ABC.tracker = [
  { id: "L001", company: "Prime Pharma", sector: "Pharma", contact: "S. Mehta", role: "CIO", added: "2026-10-21",
    status: "Contacted", lastContact: "2026-10-24", next: "2026-10-31", notes: "Email sent" },
  { id: "L002", company: "Alpha Motors", sector: "Automotive", contact: "R. Sharma", role: "Head HR", added: "2026-10-23",
    status: "Interested", lastContact: "2026-10-29", next: "2026-11-03", notes: "Asked for discussion" },
  { id: "L003", company: "Bright Retail", sector: "Retail", contact: "Neha Kapoor", role: "HR Manager", added: "2026-10-24",
    status: "Contacted", lastContact: "2026-10-25", next: "2026-10-30", notes: "No response" },
  { id: "L004", company: "GreenBuild", sector: "Real Estate", contact: "Amit Rao", role: "L&D Head", added: "2026-10-24",
    status: "New", lastContact: "", next: "", notes: "Email missing" },
  { id: "L005", company: "Nova Manufacturing", sector: "Manufacturing", contact: "Priya Nair", role: "Head Operations", added: "2026-10-25",
    status: "Contacted", lastContact: "2026-10-28", next: "2026-11-04", notes: "Follow-up due" },
  { id: "L006", company: "Style Homes", sector: "Real Estate", contact: "Kavita Shah", role: "HR Head", added: "2026-10-25",
    status: "New", lastContact: "", next: "", notes: "Research completed" },
  { id: "L007", company: "MegaAuto", sector: "Automotive", contact: "Vijay Jain", role: "Head IT", added: "2026-10-26",
    status: "Not Interested", lastContact: "2026-10-28", next: "", notes: "No current need" },
  { id: "L008", company: "HealthPlus Pharma", sector: "Pharma", contact: "Ashok Menon", role: "CTO", added: "2026-10-27",
    status: "Interested", lastContact: "2026-10-30", next: "2026-11-02", notes: "Requested information" },
  { id: "L009", company: "Alpha Motors Ltd.", sector: "Automotive", contact: "Rakesh Sharma", role: "Head HR", added: "2026-10-28",
    status: "New", lastContact: "", next: "", notes: "Added from website" },
  { id: "L010", company: "Metro Retail", sector: "Retail", contact: "Anita Roy", role: "Head HR", added: "2026-10-29",
    status: "Contacted", lastContact: "2026-10-31", next: "2026-11-07", notes: "No response" },
  { id: "L011", company: "BuildRight", sector: "Real Estate", contact: "Sanjay Nair", role: "Operations Head", added: "2026-10-30",
    status: "Interested", lastContact: "2026-11-03", next: "2026-11-06", notes: "Call requested" },
  { id: "L012", company: "Local Print House", sector: "Printing", contact: "Raj Kumar", role: "Owner", added: "2026-10-30",
    status: "Approved", lastContact: "", next: "", notes: "Ready for Sales" },
  { id: "L013", company: "Care Pharma", sector: "Pharmaceuticals", contact: "Meera Iyer", role: "Head L&D", added: "2026-11-01",
    status: "Contacted", lastContact: "2026-11-04", next: "2026-11-11", notes: "Email opened" },
  { id: "L014", company: "AutoParts India", sector: "Automotive", contact: "", role: "", added: "2026-11-02",
    status: "Research", lastContact: "", next: "", notes: "Contact not found" },
  { id: "L015", company: "Zen Manufacturing", sector: "Manufacturing", contact: "Karan Shah", role: "CIO", added: "2026-11-03",
    status: "Contacted", lastContact: "2026-11-05", next: "2026-11-12", notes: "Call not answered" }
];

/* The directory index the discovery step reads. Company facts and contact facts
   each carry the source they were read from, which is what T5 shows on every field. */
ABC.directory = [
  { name: "Alpha Motors", sector: "Automotive", employees: 2400, city: "Pune", web: "alphamotors.example", operating: true,
    contact: "R. Sharma", role: "Head HR", email: "r.sharma@alphamotors.example", phone: "",
    src: "Business directory", host: "directory.example", csrc: "Business directory", chost: "directory.example", inTracker: true },
  { name: "Alpha Motors Ltd.", sector: "Automotive", employees: 2400, city: "Pune", web: "alphamotors.example", operating: true,
    contact: "Rakesh Sharma", role: "Head HR", email: "rakesh.sharma@alphamotors.example", phone: "",
    src: "Company website", host: "alphamotors.example", csrc: "Company website", chost: "alphamotors.example", inTracker: true },
  { name: "Bright Retail", sector: "Retail", employees: 850, city: "Mumbai", web: "brightretail.example", operating: true,
    contact: "Neha Kapoor", role: "HR Manager", email: "neha@brightretail.example", phone: "",
    src: "Company website", host: "brightretail.example", csrc: "Company website", chost: "brightretail.example", inTracker: true },
  { name: "GreenBuild", sector: "Real Estate", employees: 320, city: "Hyderabad", web: "greenbuild.example", operating: true,
    contact: "Amit Rao", role: "L&D Head", email: "", phone: "",
    src: "Company website", host: "greenbuild.example", csrc: "Company website", chost: "greenbuild.example", inTracker: true },
  { name: "Prime Pharma", sector: "Pharmaceuticals", employees: 4500, city: "Ahmedabad", web: "primepharma.example", operating: true,
    contact: "S. Mehta", role: "CIO", email: "smehta@primepharma.example", phone: "",
    src: "Business directory", host: "directory.example", csrc: "Business directory", chost: "directory.example", inTracker: true },
  { name: "Local Print House", sector: "Printing", employees: 75, city: "Delhi", web: "localprint.example", operating: true,
    contact: "Raj Kumar", role: "Owner", email: "raj@localprint.example", phone: "",
    src: "Online directory", host: "directory.example", csrc: "Online directory", chost: "directory.example", inTracker: true },
  { name: "Nova Manufacturing", sector: "Manufacturing", employees: 1100, city: "Chennai", web: "novamfg.example", operating: true,
    contact: "Priya Nair", role: "Head Operations", email: "", phone: "",
    src: "Industry list", host: "directory.example", csrc: "Industry list", chost: "directory.example", inTracker: true },
  { name: "Style Homes", sector: "Real Estate", employees: 140, city: "Mumbai", web: "stylehomes.example", operating: true,
    contact: "Kavita Shah", role: "HR Head", email: "ks@stylehomes.example", phone: "",
    src: "Online directory", host: "directory.example", csrc: "Online directory", chost: "directory.example", inTracker: true },
  { name: "MegaAuto", sector: "Automotive", employees: 1800, city: "Gurugram", web: "megaauto.example", operating: true,
    contact: "Vijay Jain", role: "Head IT", email: "vijay.jain@megaauto.example", phone: "",
    src: "Online directory", host: "directory.example", csrc: "Online directory", chost: "directory.example", inTracker: true },
  { name: "HealthPlus Pharma", sector: "Pharmaceuticals", employees: 2600, city: "Mumbai", web: "healthpluspharma.example", operating: true,
    contact: "Ashok Menon", role: "CTO", email: "a.menon@healthpluspharma.example", phone: "",
    src: "Business directory", host: "directory.example", csrc: "Business directory", chost: "directory.example", inTracker: true },
  { name: "Metro Retail", sector: "Retail", employees: 3100, city: "Bengaluru", web: "metroretail.example", operating: true,
    contact: "Anita Roy", role: "Head HR", email: "anita.roy@metroretail.example", phone: "",
    src: "Business directory", host: "directory.example", csrc: "Business directory", chost: "directory.example", inTracker: true },
  { name: "BuildRight", sector: "Real Estate", employees: 640, city: "Noida", web: "buildright.example", operating: true,
    contact: "Sanjay Nair", role: "Operations Head", email: "sanjay@buildright.example", phone: "",
    src: "Online directory", host: "directory.example", csrc: "Online directory", chost: "directory.example", inTracker: true },
  { name: "Care Pharma", sector: "Pharmaceuticals", employees: 950, city: "Hyderabad", web: "carepharma.example", operating: true,
    contact: "Meera Iyer", role: "Head L&D", email: "meera.iyer@carepharma.example", phone: "",
    src: "Company website", host: "carepharma.example", csrc: "Company website", chost: "carepharma.example", inTracker: true },
  { name: "AutoParts India", sector: "Automotive", employees: 520, city: "Pune", web: "autopartsindia.example", operating: true,
    contact: "", role: "", email: "", phone: "",
    src: "Industry list", host: "directory.example", csrc: "", chost: "", inTracker: true },
  { name: "Zen Manufacturing", sector: "Manufacturing", employees: 1450, city: "Pune", web: "zenmfg.example", operating: true,
    contact: "Karan Shah", role: "CIO", email: "karan.shah@zenmfg.example", phone: "",
    src: "Business directory", host: "directory.example", csrc: "Business directory", chost: "directory.example", inTracker: true },

  { name: "Sundaram Auto Components", sector: "Automotive", employees: 3200, city: "Chennai", web: "sundaramauto.example", operating: true,
    contact: "R. Venkatesh", role: "Head of Human Resources", email: "r.venkatesh@sundaramauto.example", phone: "",
    src: "Industry list", host: "directory.example", csrc: "Company website", chost: "sundaramauto.example", inTracker: false },
  { name: "Kiran Precision Tools", sector: "Manufacturing", employees: 780, city: "Rajkot", web: "kiranprecision.example", operating: true,
    contact: "Jignesh Patel", role: "Head Operations", email: "jignesh@kiranprecision.example", phone: "",
    src: "Business directory", host: "directory.example", csrc: "Business directory", chost: "directory.example", inTracker: false },
  { name: "Anand Forge and Tools", sector: "Manufacturing", employees: 410, city: "Ludhiana", web: "anandforge.example", operating: true,
    contact: "Harpreet Singh", role: "Head HR", email: "hr@anandforge.example", phone: "",
    src: "Online directory", host: "directory.example", csrc: "Company website", chost: "anandforge.example", inTracker: false },
  { name: "Vasant Retail Group", sector: "Retail", employees: 2400, city: "Ahmedabad", web: "vasantretail.example", operating: true,
    contact: "Nilesh Shah", role: "Head HR", email: "nilesh@vasantretail.example", phone: "",
    src: "Business directory", host: "directory.example", csrc: "Business directory", chost: "directory.example", inTracker: false },
  { name: "Sanjeevani Labs", sector: "Pharmaceuticals", employees: 1300, city: "Indore", web: "sanjeevanilabs.example", operating: true,
    contact: "Ritu Bansal", role: "CIO", email: "ritu@sanjeevanilabs.example", phone: "",
    src: "Company website", host: "sanjeevanilabs.example", csrc: "Company website", chost: "sanjeevanilabs.example", inTracker: false },
  { name: "Prestige Landmark", sector: "Real Estate", employees: 560, city: "Bengaluru", web: "prestigelandmark.example", operating: true,
    contact: "Deepak Rao", role: "Head Operations", email: "deepak@prestigelandmark.example", phone: "",
    src: "Industry list", host: "directory.example", csrc: "Company website", chost: "prestigelandmark.example", inTracker: false },
  { name: "Coastal Motors", sector: "Automotive", employees: 190, city: "Kochi", web: "coastalmotors.example", operating: true,
    contact: "Thomas Joseph", role: "Owner", email: "thomas@coastalmotors.example", phone: "",
    src: "Online directory", host: "directory.example", csrc: "Online directory", chost: "directory.example", inTracker: false },
  { name: "Orbit Polymers", sector: "Manufacturing", employees: 220, city: "Vapi", web: "orbitpolymers.example", operating: true,
    contact: "Falguni Desai", role: "Head HR", email: "falguni@orbitpolymers.example", phone: "",
    src: "Business directory", host: "directory.example", csrc: "Business directory", chost: "directory.example", inTracker: false },
  { name: "Meridian Estates", sector: "Real Estate", employees: 310, city: "Pune", web: "", operating: true,
    contact: "S. Kulkarni", role: "Head Operations", email: "s.kulkarni@meridianestates.example", phone: "",
    src: "Online directory", host: "directory.example", csrc: "Online directory", chost: "directory.example", inTracker: false },
  { name: "Kalyani Pharma", sector: "Pharmaceuticals", employees: 2100, city: "Pune", web: "kalyanipharma.example", operating: true,
    contact: "Aparna Joshi", role: "Head L&D", email: "aparna.joshi@kalyanipharma.example", phone: "",
    src: "Business directory", host: "directory.example", csrc: "Business directory", chost: "directory.example", inTracker: false },
  { name: "Trident Interiors", sector: "Retail", employees: 240, city: "Mumbai", web: "tridentinteriors.example", operating: false,
    contact: "Mala Rane", role: "Head HR", email: "mala@tridentinteriors.example", phone: "",
    src: "Online directory", host: "directory.example", csrc: "Online directory", chost: "directory.example", inTracker: false }
];
