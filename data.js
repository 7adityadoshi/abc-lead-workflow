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
    ai: "Nothing", human: "Which sectors, sizes and roles are in scope",
    why: "This decides what ABC sells into. No data source can make that call.", fixes: "F3" },
  { id: "T2", lane: "analyst", laneName: "Marketing Analyst", step: "Run discovery for one sector", who: "AI",
    ai: "Searches directories and company sites, lists candidates with a source link each", human: "Which sector to work on next",
    why: "Searching is repetitive and fast for a machine; where to spend effort is the analyst's call.", fixes: "F2" },
  { id: "T3", lane: "analyst", laneName: "Marketing Analyst", step: "De-duplicate the candidates", who: "AI",
    ai: "Matches name, domain and person against the master sheet", human: "Nothing, unless a match is ambiguous and goes to T7",
    why: "String matching is exactly what people get wrong by eye.", fixes: "F5" },
  { id: "T4", lane: "analyst", laneName: "Marketing Analyst", step: "Shortlist the candidates", who: "Human with AI",
    ai: "Scores each company against the Rules tab and shows why", human: "Which companies are worth the manager's time",
    why: "Fit is a judgement, and the analyst owns the list he sends up.", fixes: "F2, F3" },
  { id: "T5", lane: "analyst", laneName: "Marketing Analyst", step: "Pull company facts and sources", who: "AI",
    ai: "Fills sector, size, location and website, with a source URL on every field", human: "Nothing, unless a source looks wrong",
    why: "Reading and typing across many sites is the slowest, most mechanical part of the job.", fixes: "F4, F7" },
  { id: "T6", lane: "specialist", laneName: "Data Quality Specialist", step: "Score and route each record", who: "AI",
    ai: "Checks the rules, completeness and source count, sends failures to the exception queue", human: "Nothing",
    why: "This is arithmetic against a written rule, not judgement.", fixes: "F3" },
  { id: "T7", lane: "analyst", laneName: "Marketing Analyst", step: "Resolve the exceptions", who: "Human with AI",
    ai: "Shows both sides of a duplicate or a missing field, with the source of each", human: "Merge, keep separate, or drop",
    why: "A wrong merge loses a real lead and can put two reps on one client.", fixes: "F5" },
  { id: "T8", lane: "specialist", laneName: "Data Quality Specialist", step: "Verify what matters", who: "Human with AI",
    ai: "Pre-checks email and phone formats and flags what it could not confirm", human: "Signs the record off as verified",
    why: "The guidelines require a person to say the contact can reasonably be checked.", fixes: "F4, F7" },
  { id: "T9", lane: "manager", laneName: "Marketing Manager", step: "Release verified leads to Sales", who: "Human with AI",
    ai: "Shows only the records that passed, with the fit reason", human: "Which leads go to Sales",
    why: "The manager answers for the pipeline that Sales works.", fixes: "F1, F3" },
  { id: "T10", lane: "sales", laneName: "Sales Representative", step: "Publish to the Sales view", who: "System",
    ai: "Moves the row and notifies the rep", human: "Nothing",
    why: "A notification is a system job; a person doing it is a delay.", fixes: "F8" },
  { id: "T11", lane: "sales", laneName: "Sales Representative", step: "Draft and send the first contact", who: "Human with AI",
    ai: "Drafts the email from the record and the reason the company fits", human: "Whether to send, and every word in it",
    why: "The first contact is the relationship. ABC speaks in one voice and a person signs it.", fixes: "F8" },
  { id: "T12", lane: "sales", laneName: "Sales Representative", step: "Log the outcome of the call", who: "Human",
    ai: "Transcribes a short voice note into the fields", human: "What the outcome actually was",
    why: "Only the person who had the conversation knows what was said.", fixes: "F8" },
  { id: "T13", lane: "sales", laneName: "Sales Representative", step: "Work the follow-up list", who: "AI",
    ai: "Sets the next date, shows a daily due list, drafts the follow-up", human: "Whether the draft is right and when to push",
    why: "Dates and reminders are memory work. Deciding to chase is the rep's.", fixes: "F8" },
  { id: "T14", lane: "manager", laneName: "Marketing Manager", step: "Review the week, prepare the proposal", who: "Human with AI",
    ai: "Drafts the pipeline summary from the sheet", human: "What to escalate, what to drop, and the scope and price of a proposal",
    why: "The summary is arithmetic; the commercial call is the manager's.", fixes: "F1, F8" }
];

ABC.roles = [
  { id: "analyst", name: "Marketing Analyst", steps: ["T2", "T3", "T4", "T5", "T7"],
    blurb: "Runs discovery, removes duplicates, shortlists against the rules, pulls company facts with a source on every field, and resolves the exceptions.",
    holds: "Owns the list until it reaches Sales." },
  { id: "manager", name: "Marketing Manager", steps: ["T1", "T9", "T14"],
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
    email: "r.sharma@alphamotors.in", website: "alphamotors.in", source: "Business directory" },
  { name: "Bright Retail", sector: "Retail", employees: 850, location: "Mumbai", contact: "Neha Kapoor", role: "HR Manager",
    email: "neha@brightretail.in", website: "brightretail.in", source: "Company website" },
  { name: "GreenBuild", sector: "Real Estate", employees: 320, location: "Hyderabad", contact: "Amit Rao", role: "L&D Head",
    email: "", website: "greenbuild.in", source: "Company website" },
  { name: "Prime Pharma", sector: "Pharmaceuticals", employees: 4500, location: "Ahmedabad", contact: "S. Mehta", role: "CIO",
    email: "smehta@primepharma.in", website: "primepharma.in", source: "Business directory" },
  { name: "Local Print House", sector: "Printing", employees: 75, location: "Delhi", contact: "Raj Kumar", role: "Owner",
    email: "raj@localprint.in", website: "localprint.in", source: "Online directory" },
  { name: "Alpha Motors Ltd.", sector: "Automotive", employees: 2400, location: "Pune", contact: "Rakesh Sharma", role: "Head HR",
    email: "rakesh.sharma@alphamotors.in", website: "alphamotors.in", source: "Company website" },
  { name: "Nova Manufacturing", sector: "Manufacturing", employees: 1100, location: "Chennai", contact: "Priya Nair", role: "Head Operations",
    email: "", website: "novamfg.in", source: "Industry list" },
  { name: "Style Homes", sector: "Real Estate", employees: 140, location: "Mumbai", contact: "Kavita Shah", role: "HR Head",
    email: "ks@stylehomes.in", website: "stylehomes.in", source: "Online directory" }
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
  { name: "Alpha Motors", sector: "Automotive", employees: 2400, city: "Pune", web: "alphamotors.in", operating: true,
    contact: "R. Sharma", role: "Head HR", email: "r.sharma@alphamotors.in", phone: "",
    src: "Business directory", host: "indiamart.com", csrc: "Business directory", chost: "indiamart.com", inTracker: true },
  { name: "Alpha Motors Ltd.", sector: "Automotive", employees: 2400, city: "Pune", web: "alphamotors.in", operating: true,
    contact: "Rakesh Sharma", role: "Head HR", email: "rakesh.sharma@alphamotors.in", phone: "",
    src: "Company website", host: "alphamotors.in", csrc: "Company website", chost: "alphamotors.in", inTracker: true },
  { name: "Bright Retail", sector: "Retail", employees: 850, city: "Mumbai", web: "brightretail.in", operating: true,
    contact: "Neha Kapoor", role: "HR Manager", email: "neha@brightretail.in", phone: "",
    src: "Company website", host: "brightretail.in", csrc: "Company website", chost: "brightretail.in", inTracker: true },
  { name: "GreenBuild", sector: "Real Estate", employees: 320, city: "Hyderabad", web: "greenbuild.in", operating: true,
    contact: "Amit Rao", role: "L&D Head", email: "", phone: "",
    src: "Company website", host: "greenbuild.in", csrc: "Company website", chost: "greenbuild.in", inTracker: true },
  { name: "Prime Pharma", sector: "Pharmaceuticals", employees: 4500, city: "Ahmedabad", web: "primepharma.in", operating: true,
    contact: "S. Mehta", role: "CIO", email: "smehta@primepharma.in", phone: "",
    src: "Business directory", host: "indiamart.com", csrc: "Business directory", chost: "indiamart.com", inTracker: true },
  { name: "Local Print House", sector: "Printing", employees: 75, city: "Delhi", web: "localprint.in", operating: true,
    contact: "Raj Kumar", role: "Owner", email: "raj@localprint.in", phone: "",
    src: "Online directory", host: "justdial.com", csrc: "Online directory", chost: "justdial.com", inTracker: true },
  { name: "Nova Manufacturing", sector: "Manufacturing", employees: 1100, city: "Chennai", web: "novamfg.in", operating: true,
    contact: "Priya Nair", role: "Head Operations", email: "", phone: "",
    src: "Industry list", host: "tracxn.com", csrc: "Industry list", chost: "tracxn.com", inTracker: true },
  { name: "Style Homes", sector: "Real Estate", employees: 140, city: "Mumbai", web: "stylehomes.in", operating: true,
    contact: "Kavita Shah", role: "HR Head", email: "ks@stylehomes.in", phone: "",
    src: "Online directory", host: "justdial.com", csrc: "Online directory", chost: "justdial.com", inTracker: true },
  { name: "MegaAuto", sector: "Automotive", employees: 1800, city: "Gurugram", web: "megaauto.in", operating: true,
    contact: "Vijay Jain", role: "Head IT", email: "vijay.jain@megaauto.in", phone: "",
    src: "Online directory", host: "justdial.com", csrc: "Online directory", chost: "justdial.com", inTracker: true },
  { name: "HealthPlus Pharma", sector: "Pharmaceuticals", employees: 2600, city: "Mumbai", web: "healthpluspharma.in", operating: true,
    contact: "Ashok Menon", role: "CTO", email: "a.menon@healthpluspharma.in", phone: "",
    src: "Business directory", host: "indiamart.com", csrc: "Business directory", chost: "indiamart.com", inTracker: true },
  { name: "Metro Retail", sector: "Retail", employees: 3100, city: "Bengaluru", web: "metroretail.in", operating: true,
    contact: "Anita Roy", role: "Head HR", email: "anita.roy@metroretail.in", phone: "",
    src: "Business directory", host: "indiamart.com", csrc: "Business directory", chost: "indiamart.com", inTracker: true },
  { name: "BuildRight", sector: "Real Estate", employees: 640, city: "Noida", web: "buildright.in", operating: true,
    contact: "Sanjay Nair", role: "Operations Head", email: "sanjay@buildright.in", phone: "",
    src: "Online directory", host: "justdial.com", csrc: "Online directory", chost: "justdial.com", inTracker: true },
  { name: "Care Pharma", sector: "Pharmaceuticals", employees: 950, city: "Hyderabad", web: "carepharma.in", operating: true,
    contact: "Meera Iyer", role: "Head L&D", email: "meera.iyer@carepharma.in", phone: "",
    src: "Company website", host: "carepharma.in", csrc: "Company website", chost: "carepharma.in", inTracker: true },
  { name: "AutoParts India", sector: "Automotive", employees: 520, city: "Pune", web: "autopartsindia.in", operating: true,
    contact: "", role: "", email: "", phone: "",
    src: "Industry list", host: "tracxn.com", csrc: "", chost: "", inTracker: true },
  { name: "Zen Manufacturing", sector: "Manufacturing", employees: 1450, city: "Pune", web: "zenmfg.in", operating: true,
    contact: "Karan Shah", role: "CIO", email: "karan.shah@zenmfg.in", phone: "",
    src: "Business directory", host: "indiamart.com", csrc: "Business directory", chost: "indiamart.com", inTracker: true },

  { name: "Sundaram Auto Components", sector: "Automotive", employees: 3200, city: "Chennai", web: "sundaramauto.in", operating: true,
    contact: "R. Venkatesh", role: "Head of Human Resources", email: "r.venkatesh@sundaramauto.in", phone: "+91 44 4286 1100",
    src: "Industry list", host: "tracxn.com", csrc: "Company website", chost: "sundaramauto.in", inTracker: false },
  { name: "Kiran Precision Tools", sector: "Manufacturing", employees: 780, city: "Rajkot", web: "kiranprecision.in", operating: true,
    contact: "Jignesh Patel", role: "Head Operations", email: "jignesh@kiranprecision.in", phone: "",
    src: "Business directory", host: "indiamart.com", csrc: "Business directory", chost: "indiamart.com", inTracker: false },
  { name: "Anand Forge and Tools", sector: "Manufacturing", employees: 410, city: "Ludhiana", web: "anandforge.in", operating: true,
    contact: "Harpreet Singh", role: "Head HR", email: "hr@anandforge.in", phone: "+91 161 402 7788",
    src: "Online directory", host: "justdial.com", csrc: "Company website", chost: "anandforge.in", inTracker: false },
  { name: "Vasant Retail Group", sector: "Retail", employees: 2400, city: "Ahmedabad", web: "vasantretail.in", operating: true,
    contact: "Nilesh Shah", role: "Head HR", email: "nilesh@vasantretail.in", phone: "",
    src: "Business directory", host: "indiamart.com", csrc: "Business directory", chost: "indiamart.com", inTracker: false },
  { name: "Sanjeevani Labs", sector: "Pharmaceuticals", employees: 1300, city: "Indore", web: "sanjeevanilabs.in", operating: true,
    contact: "Ritu Bansal", role: "CIO", email: "ritu@sanjeevanilabs.in", phone: "",
    src: "Company website", host: "sanjeevanilabs.in", csrc: "Company website", chost: "sanjeevanilabs.in", inTracker: false },
  { name: "Prestige Landmark", sector: "Real Estate", employees: 560, city: "Bengaluru", web: "prestigelandmark.in", operating: true,
    contact: "Deepak Rao", role: "Head Operations", email: "deepak@prestigelandmark.in", phone: "+91 80 4123 9900",
    src: "Industry list", host: "tracxn.com", csrc: "Company website", chost: "prestigelandmark.in", inTracker: false },
  { name: "Coastal Motors", sector: "Automotive", employees: 190, city: "Kochi", web: "coastalmotors.in", operating: true,
    contact: "Thomas Joseph", role: "Owner", email: "thomas@coastalmotors.in", phone: "",
    src: "Online directory", host: "justdial.com", csrc: "Online directory", chost: "justdial.com", inTracker: false },
  { name: "Orbit Polymers", sector: "Manufacturing", employees: 220, city: "Vapi", web: "orbitpolymers.in", operating: true,
    contact: "Falguni Desai", role: "Head HR", email: "falguni@orbitpolymers.in", phone: "",
    src: "Business directory", host: "indiamart.com", csrc: "Business directory", chost: "indiamart.com", inTracker: false },
  { name: "Meridian Estates", sector: "Real Estate", employees: 310, city: "Pune", web: "", operating: true,
    contact: "S. Kulkarni", role: "Head Operations", email: "s.kulkarni@meridianestates.in", phone: "",
    src: "Online directory", host: "justdial.com", csrc: "Online directory", chost: "justdial.com", inTracker: false },
  { name: "Kalyani Pharma", sector: "Pharmaceuticals", employees: 2100, city: "Pune", web: "kalyanipharma.in", operating: true,
    contact: "Aparna Joshi", role: "Head L&D", email: "aparna.joshi@kalyanipharma.in", phone: "+91 20 6712 4400",
    src: "Business directory", host: "indiamart.com", csrc: "Business directory", chost: "indiamart.com", inTracker: false },
  { name: "Trident Interiors", sector: "Retail", employees: 240, city: "Mumbai", web: "tridentinteriors.in", operating: false,
    contact: "Mala Rane", role: "Head HR", email: "mala@tridentinteriors.in", phone: "",
    src: "Online directory", host: "justdial.com", csrc: "Online directory", chost: "justdial.com", inTracker: false }
];
