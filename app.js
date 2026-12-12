/* ABC lead generation, working prototype.
   One record, one place. Rules in the process. Two human gates. Source on every field. */

(function () {
  "use strict";

  var KEY = "abc-lead-prototype-v1";
  var state = null;

  /* ---------- helpers ---------- */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function todayISO() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function nowISO() { return new Date().toISOString(); }
  function fmtDate(iso) {
    if (!iso) return "";
    var p = String(iso).slice(0, 10).split("-");
    var m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return Number(p[2]) + " " + m[Number(p[1]) - 1] + " " + p[0];
  }
  function fmtShort(iso) {
    if (!iso) return "";
    var p = String(iso).slice(0, 10).split("-");
    var m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return Number(p[2]) + " " + m[Number(p[1]) - 1];
  }
  function fmtNum(n) { return n == null || n === "" ? "" : Number(n).toLocaleString("en-IN"); }
  function daysBetween(a, b) {
    return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
  }
  function daysOverdue(iso) {
    if (!iso) return null;
    return daysBetween(String(iso).slice(0, 10), todayISO());
  }
  function normSector(s) { return ABC.sectorAlias[s] || s || ""; }
  function normRole(r) { return ABC.roleAlias[r] || r || ""; }
  function hostFor(label, site) {
    if (label === "Company website") return site || "";
    if (label === "Business directory") return "directory.example";
    if (label === "Online directory") return "directory.example";
    if (label === "Industry list") return "directory.example";
    return site || "";
  }
  function uid(prefix) { return prefix + "-" + Math.random().toString(36).slice(2, 7); }
  function actorName() { return (state.session && state.session.name) || "Unnamed"; }
  function actorRole() { return (state.session && state.session.role) || ""; }

  function toast(msg) {
    var root = document.getElementById("toast-root");
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.style.opacity = "0"; el.style.transition = "opacity .3s"; }, 2200);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
  }

  /* ---------- seeding ---------- */

  function fieldSources(base, kind) {
    var src = {};
    if (!base) return src;
    var companyLabel = kind === "sample" ? base.source : base.src;
    var companyHost = kind === "sample" ? hostFor(base.source, base.website) : base.host;
    var contactLabel = kind === "sample" ? base.source : (base.csrc || base.src);
    var contactHost = kind === "sample" ? hostFor(base.source, base.website) : (base.chost || base.host);
    ["name", "sector", "location", "website", "employees"].forEach(function (k) {
      if (companyLabel) src[k] = { label: companyLabel, host: companyHost };
    });
    ["contact", "role", "email", "phone"].forEach(function (k) {
      if (contactLabel) src[k] = { label: contactLabel, host: contactHost };
    });
    if (companyLabel) src.source = { label: companyLabel, host: companyHost };
    return src;
  }

  function seedRecords() {
    var out = [];
    ABC.tracker.forEach(function (t) {
      var sample = ABC.sampleRecords.filter(function (s) { return s.name === t.company; })[0];
      var dir = ABC.directory.filter(function (d) { return d.name === t.company; })[0];
      var base = sample || dir;
      var kind = sample ? "sample" : "directory";
      var rec = {
        id: t.id,
        origin: "tracker",
        name: t.company,
        legacy: { status: t.status, added: t.added, lastContact: t.lastContact, next: t.next, notes: t.notes, sector: t.sector, contact: t.contact, role: t.role },
        sector: base ? base.sector : t.sector,
        employees: base ? base.employees : null,
        location: base ? (base.location || base.city) : "",
        website: base ? (base.web || base.website) : "",
        contact: base ? base.contact : t.contact,
        role: base ? base.role : t.role,
        email: base ? base.email : "",
        phone: base ? (base.phone || "") : "",
        operating: base ? base.operating !== false : true,
        src: fieldSources(base, kind),
        stage: "enriched",
        held: null,
        decision: null,
        specialist: null,
        manager: null,
        history: [],
        nextFollowUp: t.next || "",
        lastContact: t.lastContact || "",
        outcome: null,
        draft: "",
        routed: null
      };
      if (t.id === "L009") {
        rec.stage = "held";
        rec.held = { type: "duplicate", againstId: "L002", rule: "Name plus person matches an existing record, and the domain is the same",
          raisedAt: "2026-11-09T18:05:00+05:30", source: "E1" };
      }
      out.push(rec);
    });
    return out;
  }

  function freshState() {
    return {
      v: 1,
      session: { role: null, name: null },
      person: null,
      rules: JSON.parse(JSON.stringify(ABC.rules)),
      records: seedRecords(),
      audit: [
        { ts: "2026-11-09T18:00:00+05:30", who: "Pack import", role: "system", action: "Master list created",
          target: "15 records", detail: "Tracker of 09 November imported as the master list, joined to the eight sample research records." },
        { ts: "2026-11-09T18:05:00+05:30", who: "De-duplication", role: "system", action: "Record held as a possible duplicate",
          target: "L009 Alpha Motors Ltd.", detail: "Same name, same person and same domain as L002 Alpha Motors. Held for a named decision under E1." },
        { ts: "2026-11-09T18:20:00+05:30", who: "Pack import", role: "system", action: "Sales view starts empty",
          target: "15 records in the pipeline", detail: "The tracker's own statuses travel with the records as history, but nothing enters the Sales view from the import: it fills only through the specialist sign-off and the manager release." }
      ],
      discovery: null,
      lastRoute: null
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || s.v !== 1) return null;
      return s;
    } catch (e) { return null; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function log(action, target, detail) {
    state.audit.unshift({ ts: nowISO(), who: actorName(), role: actorRole(), action: action, target: target, detail: detail || "" });
  }
  function rec(id) { return state.records.filter(function (r) { return r.id === id; })[0]; }
  function byStage(list) { return state.records.filter(function (r) { return list.indexOf(r.stage) > -1; }); }
  function salesVisible() {
    return state.records.filter(function (r) {
      return r.specialist && r.manager && (r.stage === "sales" || r.stage === "released");
    });
  }

  /* ---------- rules, scores, gates ---------- */

  function hasValue(r, k) {
    if (k === "source") return !!(r.src && Object.keys(r.src).length);
    if (k === "employees") return r.employees != null && r.employees !== "";
    return r[k] != null && String(r[k]).trim() !== "" && String(r[k]).trim() !== "-";
  }

  function ruleChecks(r) {
    var rules = state.rules;
    var sector = normSector(r.sector);
    var role = normRole(r.role);
    return [
      { key: "sector", label: "Target sector", pass: sector && rules.sectors.indexOf(sector) > -1,
        detail: sector ? (rules.sectors.indexOf(sector) > -1 ? sector + " is a target sector" : sector + " is not one of the five target sectors") : "Sector is blank" },
      { key: "size", label: "More than 200 employees", pass: r.employees > rules.minEmployees,
        detail: r.employees ? fmtNum(r.employees) + " employees" : "Employee count is blank" },
      { key: "india", label: "Operations in India", pass: hasValue(r, "location"),
        detail: hasValue(r, "location") ? "Recorded location: " + r.location : "No location recorded" },
      { key: "website", label: "Identifiable company website", pass: hasValue(r, "website"),
        detail: hasValue(r, "website") ? r.website : "No website recorded" },
      { key: "operating", label: "Appears to be currently operating", pass: r.operating !== false,
        detail: r.operating === false ? "Directory marks the company as not operating" : "Nothing on record says it has closed" },
      { key: "role", label: "Contact is in a target role", pass: !!role && rules.roles.indexOf(role) > -1,
        detail: role ? (rules.roles.indexOf(role) > -1 ? role + " is a target role" : r.role + " is not one of the six target roles") : "Job title is blank" }
    ];
  }

  function ruleScore(r) {
    var w = { sector: 20, size: 20, india: 20, website: 20, operating: 10, role: 10 };
    return ruleChecks(r).reduce(function (n, c) { return n + (c.pass ? w[c.key] : 0); }, 0);
  }
  function mandatoryPass(r) {
    return ruleChecks(r).filter(function (c) { return c.key !== "role"; }).every(function (c) { return c.pass; });
  }

  function gaps(r) {
    var out = [];
    ABC.requiredFields.forEach(function (f) {
      if (f.optional) return;
      if (!hasValue(r, f.key)) out.push({ key: f.key, label: f.label, why: "blank" });
      else if (!r.src[f.key]) out.push({ key: f.key, label: f.label, why: "no source" });
    });
    return out;
  }

  function confidence(r) {
    var req = ABC.requiredFields.filter(function (f) { return !f.optional; });
    var withVal = req.filter(function (f) { return hasValue(r, f.key); });
    var withSrc = withVal.filter(function (f) { return r.src[f.key]; });
    var set = {};
    Object.keys(r.src).forEach(function (k) { set[r.src[k].label + "|" + r.src[k].host] = 1; });
    var n = Object.keys(set).length;
    var completeness = withSrc.length / req.length;
    var agreement = n >= 2 ? 1 : n === 1 ? 0.55 : 0;
    return Math.round(55 * completeness + 45 * agreement);
  }

  function fitReason(r) {
    var parts = [];
    var sec = normSector(r.sector);
    if (state.rules.sectors.indexOf(sec) > -1) parts.push(sec + " sits in a target sector");
    if (r.employees > state.rules.minEmployees) parts.push(fmtNum(r.employees) + " employees, above the 200 line");
    if (r.location) parts.push("operations in " + r.location);
    var role = normRole(r.role);
    if (role && state.rules.roles.indexOf(role) > -1) parts.push("the contact holds a target role, " + role);
    else if (r.role) parts.push("the contact is " + r.role + ", which is not one of the six target roles");
    if (!parts.length) return "Nothing recorded yet says why this company fits.";
    var s = parts.join(", ");
    return s.charAt(0).toUpperCase() + s.slice(1) + ".";
  }

  function fitShort(r) {
    var bits = [];
    bits.push(normSector(r.sector) || r.sector || "sector unknown");
    if (r.employees) bits.push(fmtNum(r.employees) + " staff");
    if (r.location) bits.push(r.location);
    var role = normRole(r.role);
    var roleBit = role && state.rules.roles.indexOf(role) > -1 ? role : (r.role ? r.role + ", outside the target roles" : "no contact yet");
    return bits.join(", ") + ". " + roleBit.charAt(0).toUpperCase() + roleBit.slice(1) + ".";
  }

  function route(r) {
    var g = gaps(r);
    var conf = confidence(r);
    var rule = ruleScore(r);
    var ok = mandatoryPass(r) && g.length === 0 && conf >= 70;
    r.routed = { rule: rule, confidence: conf, at: nowISO(), by: actorName(), gaps: g.length };
    if (!ok) {
      r.stage = "exception";
      var why = [];
      if (!mandatoryPass(r)) why.push("fails a selection rule");
      if (g.length) why.push(g.length + " required field" + (g.length > 1 ? "s are" : " is") + " blank or unsourced");
      if (conf < 70) why.push("confidence " + conf + " is under 70");
      r.exceptionWhy = why.join("; ");
    } else {
      r.stage = "scored";
      r.exceptionWhy = null;
    }
    return r;
  }

  function stageLabel(r) {
    var m = {
      candidate: "New candidate", deduped: "De-duplicated", shortlisted: "Shortlisted", approved: "Approved by manager",
      rejected: "Rejected by manager", enriched: "Facts pulled", exception: "Exception queue", scored: "Scored, in verification",
      verified: "Verified by specialist", released: "Released to Sales", sales: "In the Sales view", dropped: "Dropped", held: "Held for a decision"
    };
    return m[r.stage] || r.stage;
  }
  function stageChip(r) {
    var cls = { exception: "chip-bad", held: "chip-warn", verified: "chip-green", released: "chip-green", sales: "chip-green", scored: "chip-ai", shortlisted: "chip-warn", approved: "chip-ai", rejected: "chip-system", candidate: "chip", deduped: "chip", enriched: "chip", dropped: "chip-system" }[r.stage] || "chip";
    return '<span class="chip ' + cls + '">' + esc(stageLabel(r)) + "</span>";
  }

  function bothGates(r) { return !!(r.specialist && r.manager); }

  function statusText(r) {
    if (r.outcome) return r.outcome;
    if (r.legacy && r.legacy.status) return "Carried over: " + r.legacy.status;
    return "New, not contacted";
  }

  /* ---------- routing ---------- */

  function parseHash() {
    var h = (location.hash || "#/").replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    if (!parts.length) return { page: "home" };
    if (parts[0] === "audit") return { page: "audit" };
    return { page: "work", role: parts[0], tab: parts[1] || defaultTab(parts[0]) };
  }
  function defaultTab(role) {
    var r = ABC.roles.filter(function (x) { return x.id === role; })[0];
    return r ? r.steps[0].toLowerCase() : "";
  }
  function go(path) { location.hash = path; }

  function topbar() {
    var el = document.getElementById("topbar-right");
    var stepsBtn = '<button class="btn btn-sm" data-act="open-steps">All steps</button>';
    if (!state.session.role) { el.innerHTML = stepsBtn + '<a class="btn btn-sm" href="#/audit">Audit log</a>'; return; }
    var route = parseHash();
    var roleId = state.session.role;
    var shown = state.session.name || state.person;
    if (route.page === "work" && route.role && route.role !== roleId) { roleId = route.role; }
    var role = ABC.roles.filter(function (r) { return r.id === roleId; })[0];
    if (!role) { el.innerHTML = stepsBtn + '<a class="btn btn-sm" href="#/audit">Audit log</a>'; return; }
    el.innerHTML =
      '<span class="chip chip-human"><span class="dot"></span>' + esc(role.name) + (shown && shown !== role.name ? " &middot; " + esc(shown) : "") + "</span>" +
      stepsBtn +
      '<a class="btn btn-sm" href="#/audit">Audit log</a>' +
      (state.person ? '<button class="btn btn-sm" data-act="switch-role">All roles</button>' : "");
  }

  var scrollMem = {};
  var lastHash = null;

  function render() {
    if (lastHash) scrollMem[lastHash] = window.scrollY;
    topbar();
    var route = parseHash();
    var app = document.getElementById("app");
    if (route.page === "home") app.innerHTML = viewHome();
    else if (route.page === "audit") app.innerHTML = viewAudit();
    else app.innerHTML = viewWork(route);
    document.getElementById("drawer-root").innerHTML = "";
    closeSteps();
    app.classList.remove("enter");
    void app.offsetWidth;
    app.classList.add("enter");
    var here = location.hash || "#/";
    lastHash = here;
    if (route.page === "work") { try { localStorage.setItem("abc-last-route", here); } catch (e) {} }
    var y = scrollMem[here] || 0;
    requestAnimationFrame(function () { window.scrollTo(0, y); });
  }

  /* ---------- home ---------- */

  function viewHome() {
    var counts = {
      pipeline: byStage(["candidate", "deduped", "shortlisted", "approved", "enriched", "scored", "verified"]).length,
      exceptions: byStage(["exception", "held"]).length,
      sales: salesVisible().length,
      audit: state.audit.length
    };
    return '' +
      '<section class="stack">' +
        '<div class="card card-pad">' +
          '<p class="eyebrow">ABC lead generation</p>' +
          '<h1 style="max-width:22ch">The process, running, one workspace per role.</h1>' +
          '<p class="section-lead" style="margin-top:12px">This is the redesigned process from the assignment, built as the thing itself. Four roles sign in to their own working area. A lead moves through discovery, de-duplication, shortlisting, sourcing, scoring, verification and release, and only then reaches Sales. Every field carries the source it came from, both human gates are enforced in code, and every state change lands in the audit log.</p>' +
          '<div class="grid grid-4" style="margin-top:22px">' +
            statCard(counts.pipeline, "records in the pipeline") +
            statCard(counts.exceptions, "held or in the exception queue") +
            statCard(counts.sales, "in the Sales view") +
            statCard(counts.audit, "audit entries") +
          '</div>' +
        '</div>' +
        '<div class="roles">' + ABC.roles.map(roleCard).join("") + '</div>' +
        '<div class="grid grid-3">' +
          '<div class="card card-pad"><h3>Two gates, enforced</h3><p class="tiny muted" style="margin-top:8px">The specialist signs the record off, the manager signs the batch off. Nothing appears in the Sales view without both stamps, and a record with a blank field and no source cannot be released at all.</p></div>' +
          '<div class="card card-pad"><h3>Source on every field</h3><p class="tiny muted" style="margin-top:8px">A field with no source stays blank and is flagged. Nothing is guessed onto a record. Ten fields are checked, and the telephone number is the one the guidelines mark as where available.</p></div>' +
          '<div class="card card-pad"><h3>Nothing merges silently</h3><p class="tiny muted" style="margin-top:8px">A duplicate is held on entry, shown side by side with the source of each field, and waits for a named decision: merge, keep separate, or drop.</p></div>' +
        '</div>' +
        '<div class="card card-pad spread">' +
          '<div><h3>Start again from the pack</h3><p class="tiny muted" style="margin-top:6px">Puts the master list back to the fifteen tracker rows and the eight sample research records of 09 November, and clears every decision made here since.</p></div>' +
          '<button class="btn" data-act="reset">Reset to 09 November</button>' +
        '</div>' +
        (state.person ? '<div class="card card-pad spread"><div><h3>Signed in as ' + esc(state.person) + '</h3><p class="tiny muted" style="margin-top:6px">One name opens all four workspaces. Opening a role does not ask again; every action is recorded against that role and this name.</p></div><button class="btn" data-act="sign-out">Sign out</button></div>' : "") +
      '</section>';
  }

  function statCard(k, l) {
    return '<div class="stat"><div class="k">' + k + '</div><div class="l">' + esc(l) + "</div></div>";
  }

  function roleCard(role) {
    var pending = role.id === "analyst" ? byStage(["candidate", "deduped", "approved"]).length
      : role.id === "manager" ? byStage(["shortlisted", "verified"]).length
      : role.id === "specialist" ? byStage(["enriched", "scored", "exception"]).length
      : salesVisible().length;
    var label = role.id === "sales" ? "leads in the Sales view" : "records waiting on this role";
    return '<button class="role-card" data-act="signin" data-role="' + role.id + '">' +
      '<span class="steps">' + role.steps.join(" &middot; ") + "</span>" +
      "<h3>" + esc(role.name) + "</h3>" +
      '<p class="tiny muted">' + esc(role.blurb) + "</p>" +
      '<span class="count">' + pending + " " + esc(label) + "</span>" +
      "</button>";
  }

  /* ---------- work shell ---------- */

  function stepById(id) {
    return ABC.steps.filter(function (x) { return x.id === String(id || "").toUpperCase(); })[0];
  }

  function stepPanel(step) {
    if (!step) return "";
    var cls = step.finalWho === "The machine" ? "chip-ai" : step.finalWho === "Split" ? "chip-warn" : "chip-human";
    return '<section class="split" aria-label="Who does what on ' + step.id + '">' +
      '<div class="split-item"><p class="eyebrow">The machine does</p><p class="split-text">' + esc(step.machine) + "</p></div>" +
      '<div class="split-item"><p class="eyebrow">The person does</p><p class="split-text">' + esc(step.human) + "</p></div>" +
      '<div class="split-item split-final"><p class="eyebrow">Final say</p><p class="split-text"><span class="chip ' + cls + '">' + esc(step.finalWho) + "</span> " + esc(step.finalNote) + "</p></div>" +
    "</section>";
  }

  function stepNav(step) {
    var i = ABC.steps.indexOf(step);
    var prev = i > 0 ? ABC.steps[i - 1] : null;
    var next = i > -1 && i < ABC.steps.length - 1 ? ABC.steps[i + 1] : null;
    function link(s, dir) {
      if (!s) return "<span></span>";
      return '<a class="btn btn-sm" href="#/' + s.lane + "/" + s.id.toLowerCase() + '">' +
        (dir === "prev" ? "Previous: " : "Next: ") + s.id + " " + esc(shortStep(s)) + "</a>";
    }
    return '<nav class="stepnav" aria-label="Steps">' + link(prev, "prev") +
      '<span class="tiny muted">Step ' + (i + 1) + " of " + ABC.steps.length + " in the process</span>" +
      link(next, "next") + "</nav>";
  }

  function stepMenu() {
    var cols = ABC.roles.map(function (role) {
      return '<div class="menu-col"><p class="eyebrow">' + esc(role.name) + "</p>" +
        role.steps.map(function (id) {
          var st = stepById(id);
          return '<a class="menu-link" href="#/' + role.id + "/" + id.toLowerCase() + '" data-act="close-steps">' +
            '<span class="menu-id">' + st.id + '</span><span>' + esc(labelFor(role.id, st) === shortStep(st) ? st.step : labelFor(role.id, st)) + "</span>" +
            '<span class="menu-who tiny muted">' + esc(st.who) + " · final say " + esc(st.finalWho.toLowerCase()) + "</span></a>";
        }).join("") + "</div>";
    }).join("");
    return '<div class="menu-wrap" data-act="close-steps">' +
      '<div class="menu" role="dialog" aria-label="All fourteen steps">' +
        '<div class="menu-head"><div><p class="eyebrow">All fourteen steps</p>' +
        '<p class="tiny muted" style="margin-top:4px;max-width:70ch">Jump to any step in any role. Each one opens with what the machine does, what the person does, and who has the final say.</p></div>' +
        '<button class="btn btn-sm" data-act="close-steps">Close</button></div>' +
        '<div class="menu-grid">' + cols + "</div>" +
      "</div></div>";
  }

  var menuOpenedAt = 0;
  function openSteps() {
    menuOpenedAt = Date.now();
    document.getElementById("menu-root").innerHTML = stepMenu();
    document.body.style.overflow = "hidden";
  }
  function closeSteps() {
    if (Date.now() - menuOpenedAt < 350) return;
    document.getElementById("menu-root").innerHTML = "";
    document.body.style.overflow = "";
  }

  function viewWork(route) {
    var role = ABC.roles.filter(function (r) { return r.id === route.role; })[0];
    if (!role) return '<div class="card empty"><h4>That role does not exist</h4><p><a href="#/">Back to the roles</a></p></div>';
    if (!state.session.role || state.session.role !== role.id) {
      if (state.person) {
        state.session = { role: role.id, name: state.person };
        save();
      } else {
        return '<div class="card card-pad" style="max-width:620px;margin:40px auto">' +
          "<h2>Sign in once, then work as " + esc(role.name) + "</h2>" +
          '<p class="tiny muted" style="margin-top:8px">One name opens all four workspaces. Every decision is recorded against the role and your name, and you can move between the roles without signing in again.</p>' +
          '<div class="field" style="margin-top:18px"><label class="lbl" for="signin-name">Your name</label>' +
          '<input id="signin-name" type="text" value="" placeholder="Your name" autocomplete="off">' +
          '<p class="hint">Leave it blank and the role title is used instead.</p></div>' +
          '<button class="btn btn-primary" data-act="do-signin" data-role="' + role.id + '">Enter ' + esc(role.name) + "</button>" +
          ' <a class="btn" href="#/">Choose another role</a></div>';
      }
    }
    var stepList = role.steps.map(function (id) { return ABC.steps.filter(function (s) { return s.id === id; })[0]; });
    var rail = stepList.map(function (s) {
      var n = tabCount(role.id, s.id);
      return '<a href="#/' + role.id + "/" + s.id.toLowerCase() + '" class="' + (route.tab === s.id.toLowerCase() ? "active" : "") + '">' +
        '<span><span class="rail-step">' + s.id + '</span> ' + esc(labelFor(role.id, s)) + '</span>' +
        (n ? '<span class="rail-count">' + n + "</span>" : "") + "</a>";
    }).join("");
    return '<div class="work">' +
      '<nav class="rail" aria-label="Steps">' +
        '<div class="rail-head"><p class="eyebrow">' + esc(role.name) + '</p><p class="tiny muted" style="margin-top:4px">' + role.steps.length + " steps in this role</p></div>" +
        rail +
        '<p class="rail-note">' + esc(role.holds) + '</p>' +
      "</nav>" +
      '<div class="stack">' + roleHeader(role) + stepPanel(stepById(route.tab)) + viewTab(role.id, route.tab) + stepNav(stepById(route.tab)) + "</div>" +
    "</div>";
  }

  function shortStep(s) {
    return s.step.replace("the candidates", "candidates").replace("Set the target rules for the quarter", "Target rules")
      .replace("Run discovery for one sector", "Discovery").replace("De-duplicate candidates", "Duplicates")
      .replace("Shortlist the candidates", "Shortlist").replace("Pull company facts and sources", "Company facts")
      .replace("Resolve the exceptions", "Exceptions").replace("Score and route each record", "Score and route")
      .replace("Verify what matters", "Verify").replace("Release verified leads to Sales", "Release to Sales")
      .replace("Publish to the Sales view", "Sales view").replace("Draft and send the first contact", "First contact")
      .replace("Log the outcome of the call", "Log a call").replace("Work the follow-up list", "Follow-ups")
      .replace("Review the week, prepare the proposal", "Weekly review").replace("Approve the shortlist", "Approve shortlist");
  }

  function labelFor(roleId, step) {
    if (!step) return "";
    if (roleId === "manager" && step.id === "T4") return "Approve the shortlist";
    return shortStep(step);
  }

  function tabCount(role, step) {
    if (role === "analyst" && step === "T3") return byStage(["candidate"]).length;
    if (role === "analyst" && step === "T4") return byStage(["deduped"]).length;
    if (role === "analyst" && step === "T5") return byStage(["approved"]).length;
    if (role === "analyst" && step === "T7") return byStage(["exception", "held"]).length;
    if (role === "manager" && step === "T4") return byStage(["shortlisted"]).length;
    if (role === "manager" && step === "T9") return byStage(["verified"]).length;
    if (role === "specialist" && step === "T6") return byStage(["enriched", "approved"]).length;
    if (role === "specialist" && step === "T8") return byStage(["scored"]).length;
    if (role === "sales" && step === "T10") return salesVisible().length;
    if (role === "sales" && step === "T13") return dueList().length;
    return 0;
  }

  function roleHeader(role) {
    return '<div class="spread" style="align-items:flex-end">' +
      "<div><h1>" + esc(role.name) + "</h1>" +
      '<p class="tiny muted" style="margin-top:6px;max-width:60ch">' + esc(role.blurb) + "</p></div>" +
      '<div class="row-tight">' + role.steps.map(function (id) { return '<span class="chip chip-system">' + id + "</span>"; }).join("") + "</div>" +
    "</div>";
  }

  function viewTab(role, tab) {
    var key = role + ":" + (tab || "").toUpperCase();
    var fn = TABS[key];
    if (!fn) return '<div class="card empty"><h4>No tool here yet</h4><p>Pick a step from the left.</p></div>';
    return fn();
  }

  var TABS = {};

  /* The one sentence the interface and the written document both use. */
  var VIDEO_WHY = "A short personalised video is a relationship gesture for a handful of accounts. It does not scale, and a generic video sent widely would hurt ABC's name, so it is offered on this account only and never as part of the standard flow.";

  function videoBrief(r) {
    return [
      "Twenty seconds, filmed by the rep, for " + r.name + ".",
      "Open on the rep, name and ABC in one line.",
      "One sentence on why this company: " + fitReason(r) + ".",
      "One sentence to " + (r.contact || "the contact") + (r.role ? ", " + r.role : "") + ", by name, about " + (r.sector || "their") + " teams.",
      "Close with one ask: a twenty minute call.",
      "Made in Google Flow on the ABC video account. The rep records it, watches it once, and attaches the link to the email above."
    ].join("\n");
  }

  /* ---------- shared bits ---------- */

  function scoreBar(n, threshold) {
    var cls = n >= (threshold || 70) ? "green" : n >= 50 ? "amber" : "";
    return '<div class="score"><div class="score-bar ' + cls + '"><span style="width:' + Math.max(2, Math.min(100, n)) + '%"></span></div><span class="score-num">' + n + "</span></div>";
  }

  function srcText(r, k) {
    var s = r.src[k];
    if (!s) return '<span class="src" style="color:var(--red)">No source recorded</span>';
    return '<span class="src"><b>' + esc(s.label) + "</b> &middot; " + esc(s.host) + "</span>";
  }

  function fieldRow(r, key, label, optional) {
    var val = r[key];
    var shown = key === "employees" ? fmtNum(val) : val;
    var blank = !hasValue(r, key);
    if (key === "source") {
      var seen = {}, list = [];
      Object.keys(r.src).forEach(function (k) {
        var s = r.src[k];
        if (seen[s.label + s.host]) return;
        seen[s.label + s.host] = 1;
        list.push(s.label + " on " + s.host);
      });
      return '<div class="field-row"><div class="field-label">' + esc(label) + "</div>" +
        '<div class="field-value">' + (list.length ? esc(list.join("; ")) : '<span class="field-blank">No source recorded</span>') + "</div></div>";
    }
    return '<div class="field-row"><div class="field-label">' + esc(label) + (optional ? ' <span class="tiny">(where available)</span>' : "") + "</div>" +
      '<div class="field-value">' +
        (blank ? '<span class="field-blank">Blank. Left empty rather than guessed.</span>' : esc(shown)) +
        (blank && !optional ? srcText(r, key) : blank ? "" : srcText(r, key)) +
      "</div></div>";
  }

  function openDrawer(id) {
    var r = rec(id);
    if (!r) return;
    var root = document.getElementById("drawer-root");
    root.innerHTML = '<div class="drawer-back" data-act="close-drawer"><div class="drawer" data-stop="1">' +
      '<div class="drawer-head"><div><p class="eyebrow">' + esc(r.id) + " &middot; " + esc(stageLabel(r)) + "</p>" +
        '<h2 style="margin-top:4px">' + esc(r.name) + "</h2>" +
        '<p class="tiny muted" style="margin-top:4px">' + esc(fitReason(r)) + "</p></div>" +
        '<button class="btn btn-sm" data-act="close-drawer">Close</button></div>' +
      '<div class="drawer-body">' + drawerBody(r) + "</div></div></div>";
  }

  function drawerBody(r) {
    var checks = ruleChecks(r);
    var g = gaps(r);
    var conf = confidence(r), rule = ruleScore(r);
    var legacy = r.legacy
      ? '<div class="drawer-section"><h4>The tracker row of 09 November</h4><div class="table-wrap"><table class="table"><tbody>' +
        row2("Status", r.legacy.status) + row2("Added", fmtDate(r.legacy.added)) +
        row2("Last contact", r.legacy.lastContact ? fmtDate(r.legacy.lastContact) : "none recorded") +
        row2("Next follow-up", r.legacy.next ? fmtDate(r.legacy.next) : "none recorded") +
        row2("Notes", r.legacy.notes) + row2("Sector as written", r.legacy.sector) +
        "</tbody></table></div></div>"
      : "";
    return '<div class="drawer-section"><h4>The ten fields</h4>' +
        ABC.requiredFields.map(function (f) { return fieldRow(r, f.key, f.label, f.optional); }).join("") +
        '<p class="tiny muted" style="margin-top:10px">Sources are recorded as the pack records them. Company domains belong to the case\'s fictional companies, so they are shown as text rather than links.</p>' +
      "</div>" +
      '<div class="drawer-section"><h4>Two scores</h4>' +
        '<div class="spread" style="gap:18px"><div style="flex:1;min-width:180px"><p class="tiny muted">Rule score</p>' + scoreBar(rule) +
        '<p class="tiny muted" style="margin-top:6px">Confidence</p>' + scoreBar(conf) + "</div>" +
        '<div style="flex:1;min-width:200px"><ul class="rule-list">' + checks.map(function (c) {
          return '<li><span class="tick ' + (c.pass ? "tick-pass" : "tick-fail") + '">' + (c.pass ? "&check;" : "&times;") + "</span><span>" + esc(c.label) + ' <span class="muted">' + esc(c.detail) + "</span></span></li>";
        }).join("") + "</ul></div></div>" +
      "</div>" +
      (g.length ? '<div class="drawer-section"><div class="notice bad"><h4>' + g.length + " field" + (g.length > 1 ? "s" : "") + " holding this record</h4><ul class=\"rule-list\" style=\"margin-top:8px\">" +
        g.map(function (x) { return "<li><span>" + esc(x.label) + " <span class=\"muted\">(" + x.why + ")</span></span></li>"; }).join("") + "</ul></div></div>" : "") +
      '<div class="drawer-section"><h4>Two human gates</h4><div class="stack-sm">' +
        gateLine("Specialist signs the record", r.specialist) +
        gateLine("Manager signs the batch", r.manager) +
      "</div></div>" +
      legacy +
      (r.history && r.history.length ? '<div class="drawer-section"><h4>What happened to this record</h4>' +
        r.history.slice().reverse().map(function (h) { return '<div class="audit-line"><span class="when">' + esc(fmtDate(h.ts)) + '</span><span class="who">' + esc(h.who) + "</span><span>" + esc(h.detail) + "</span></div>"; }).join("") + "</div>" : "");
  }

  function row2(k, v) {
    return "<tr><td style=\"width:150px\" class=\"muted tiny\">" + esc(k) + "</td><td>" + esc(v == null || v === "" ? "none recorded" : v) + "</td></tr>";
  }

  function gateLine(label, stamp) {
    return '<div class="gate"><span class="tick ' + (stamp ? "tick-pass" : "tick-skip") + '">' + (stamp ? "&check;" : "&middot;") + "</span>" +
      "<span>" + esc(label) + (stamp ? ' <span class="muted">&middot; ' + esc(stamp.by) + ", " + esc(fmtDate(stamp.at)) + "</span>" : ' <span class="muted">&middot; not yet</span>') + "</span></div>";
  }

  /* ---------- audit ---------- */

  function viewAudit() {
    return '<div class="stack"><div class="spread"><div><h1>Audit log</h1>' +
      '<p class="tiny muted" style="margin-top:6px;max-width:60ch">Every state change, with who did it and when. AI never sets a status: interested, not interested, approved and dropped are set by a person and logged here with their name.</p></div>' +
      '<a class="btn btn-sm" href="#/">Back to the roles</a></div>' +
      '<div class="card card-pad">' + state.audit.map(function (a) {
        return '<div class="audit-line"><span class="when">' + esc(fmtDate(a.ts)) + " " + esc(String(a.ts).slice(11, 16)) + '</span><span class="who">' + esc(a.who) + "</span>" +
          "<span><strong>" + esc(a.action) + "</strong>" + (a.target ? " &middot; " + esc(a.target) : "") + (a.detail ? '<br><span class="muted tiny">' + esc(a.detail) + "</span>" : "") + "</span></div>";
      }).join("") + "</div></div>";
  }

  /* ---------- T2 discovery ---------- */

  function nextCandidateId() {
    var n = state.records.filter(function (r) { return r.origin === "discovery"; }).length + 1;
    return "C" + pad(n);
  }

  function candidateFromDir(d) {
    var r = {
      id: nextCandidateId(), origin: "discovery", name: d.name, sector: d.sector, employees: d.employees,
      location: d.city, website: d.web, contact: "", role: "", email: "", phone: "",
      operating: d.operating !== false,
      src: {
        name: { label: d.src, host: d.host }, sector: { label: d.src, host: d.host },
        location: { label: d.src, host: d.host }, website: { label: d.src, host: d.host },
        employees: { label: d.src, host: d.host }, source: { label: d.src, host: d.host }
      },
      stage: "candidate", held: null, decision: null, specialist: null, manager: null,
      history: [], nextFollowUp: "", lastContact: "", outcome: null, draft: "", routed: null,
      foundBy: { at: nowISO(), by: actorName(), sector: d.sector, source: d.src + " on " + d.host }
    };
    return r;
  }

  TABS["analyst:T2"] = function () {
    var d = state.discovery;
    var sectors = state.rules.sectors.concat(["Printing"]);
    var result = "";
    if (d) {
      var found = state.records.filter(function (r) { return r.origin === "discovery" && r.foundBy && r.foundBy.at === d.at; });
      result = '<div class="card"><div class="card-head"><div><h3>' + esc(d.sector) + ", " + found.length + " candidates found</h3>" +
        '<p class="tiny muted" style="margin-top:4px">Run by ' + esc(d.by) + " on " + esc(fmtDate(d.at)) + ". Each candidate carries the listing it came from, and nothing else is filled until T5.</p></div>" +
        '<a class="btn btn-sm" href="#/analyst/T3">De-duplicate these (' + byStage(["candidate"]).length + ")</a></div>" +
        '<div class="table-wrap"><table class="table"><thead><tr><th>Company</th><th>Sector</th><th class="num">Employees</th><th>Location</th><th>Website</th><th>Listing source</th></tr></thead><tbody>' +
        found.map(function (r) {
          return "<tr><td><strong>" + esc(r.name) + "</strong></td><td>" + esc(r.sector) + '</td><td class="num">' + fmtNum(r.employees) +
            "</td><td>" + esc(r.location) + "</td><td>" + esc(r.website || "none listed") + '</td><td class="tiny muted">' + esc(r.foundBy.source) + "</td></tr>";
        }).join("") + "</tbody></table></div></div>";
    }
    return '<div class="stack">' +
      '<div class="card card-pad">' +
        '<div class="spread"><div><h2>Run discovery for one sector</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "The analyst decides which sector to work next; the search itself is the machine's job.</p></div></div>" +
        '<div class="row" style="margin-top:18px"><div style="min-width:220px"><label class="lbl" for="disc-sector">Sector</label>' +
        '<select id="disc-sector">' + sectors.map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("") + "</select></div>" +
        '<div style="align-self:flex-end"><button class="btn btn-primary" data-act="discover">Run discovery</button></div></div>' +
        '<p class="hint">Discovery reads the directory index bundled with this build: ' + ABC.directory.length + " companies across the five target sectors plus printing. In production this step would search live directories; the index is here so the run is repeatable and every candidate can be checked.</p>" +
      "</div>" +
      result +
      '<div class="notice"><strong>Why this sits here.</strong> ' + esc(ABC.steps[1].why) + " The old process researched companies the manager had not approved yet, which is fault F2.</div>" +
    "</div>";
  };

  /* ---------- T3 de-duplication ---------- */

  function matchFor(cand) {
    var name = cand.name.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    var hits = [];
    state.records.forEach(function (r) {
      if (r.id === cand.id || r.origin === "discovery") return;
      var rn = r.name.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
      var sameName = rn === name;
      var sameSite = cand.website && r.website && cand.website.toLowerCase() === r.website.toLowerCase();
      var nameStem = rn.length > 4 && (rn.indexOf(name) === 0 || name.indexOf(rn) === 0);
      if (sameName) hits.push({ r: r, kind: "exact", why: "Same company name as " + r.id });
      else if (sameSite && nameStem) hits.push({ r: r, kind: "fuzzy", why: "Same domain (" + r.website + ") and a name that contains " + r.name });
      else if (sameSite) hits.push({ r: r, kind: "fuzzy", why: "Same domain (" + r.website + ") as " + r.id + " " + r.name });
    });
    var exact = hits.filter(function (h) { return h.kind === "exact"; });
    return exact[0] || hits[0] || null;
  }

  TABS["analyst:T3"] = function () {
    var cands = byStage(["candidate"]);
    var held = byStage(["held"]);
    var rows = cands.map(function (c) {
      var m = matchFor(c);
      return "<tr><td><strong>" + esc(c.name) + "</strong><div class=\"rec-meta\">" + esc(c.id) + " &middot; " + esc(c.website || "no website") + "</div></td>" +
        "<td>" + (m ? '<span class="chip chip-warn">Possible match</span>' : '<span class="chip chip-good">No match</span>') + "</td>" +
        '<td class="tiny">' + esc(m ? m.why : "Nothing in the master list matches this name or domain") + "</td></tr>";
    }).join("");
    return '<div class="stack">' +
      '<div class="card card-pad"><div class="spread"><div><h2>De-duplicate the candidates</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "An exact match is dropped with the record it matches named. A same-domain match with a different name is never dropped and never merged: it is held and goes to the exception queue for a named decision.</p></div>" +
        '<button class="btn btn-primary" data-act="dedupe"' + (cands.length ? "" : " disabled") + ">Run de-duplication</button></div></div>" +
      (cands.length ? '<div class="card"><div class="card-head"><h3>' + cands.length + " candidates to check</h3></div><div class=\"table-wrap\"><table class=\"table\"><thead><tr><th>Candidate</th><th>Match</th><th>What the matcher found</th></tr></thead><tbody>" + rows + "</tbody></table></div></div>"
        : '<div class="card empty"><h4>No candidates waiting</h4><p>Run discovery first, then come back.</p></div>') +
      (held.length ? '<div class="notice warn"><strong>' + held.length + " held for a decision.</strong> Held records wait in <a href=\"#/analyst/T7\">T7 Exceptions</a>. Nothing moves to Sales while a hold is open.</div>" : "") +
      '<div class="notice"><strong>Why this sits here.</strong> ' + esc(ABC.steps[2].why) + " The pack's own case is L002 Alpha Motors and L009 Alpha Motors Ltd.: same company, same person, two addresses.</div>" +
    "</div>";
  };

  /* ---------- T4 shortlist ---------- */

  TABS["analyst:T4"] = function () {
    var cands = byStage(["deduped"]);
    var shortlisted = byStage(["shortlisted"]);
    var rows = cands.map(function (c) {
      var checks = ruleChecks(c);
      return "<tr><td><strong>" + esc(c.name) + '</strong><div class="rec-meta">' + esc(c.sector) + " &middot; " + esc(c.location) + " &middot; " + fmtNum(c.employees) + " employees</div>" +
        '<div class="tiny muted" style="margin-top:4px;max-width:46ch">' + esc(fitShort(c)) + "</div></td>" +
        '<td style="min-width:120px">' + scoreBar(ruleScore(c)) + "</td>" +
        '<td class="tiny">' + (checks.filter(function (x) { return !x.pass && x.key !== "role"; }).map(function (x) { return esc(x.detail); }).join("<br>") || '<span class="muted">Passes every company rule</span>') + "</td>" +
        '<td class="tiny muted">' + (hasValue(c, "email") ? esc(c.contact + ", " + c.role) : "Contact not pulled yet") + "</td>" +
        '<td><button class="btn btn-sm" data-act="shortlist" data-id="' + c.id + '">Shortlist</button> ' +
        '<button class="btn btn-sm btn-quiet" data-act="drop" data-id="' + c.id + '" data-why="Not worth the manager\'s time">Drop</button></td></tr>';
    }).join("");
    return '<div class="stack">' +
      '<div class="card card-pad"><h2>Shortlist the candidates</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "The analyst decides which companies are worth the manager's time; the score and the reason are shown so the decision can be argued with.</p></div>" +
      (cands.length ? '<div class="card"><div class="card-head"><h3>' + cands.length + " de-duplicated, not yet shortlisted</h3></div><div class=\"table-wrap\"><table class=\"table\"><thead><tr><th>Company and why it fits</th><th>Rule score</th><th>What fails</th><th>Contact</th><th></th></tr></thead><tbody>" + rows + "</tbody></table></div></div>"
        : '<div class="card empty"><h4>Nothing waiting to be shortlisted</h4><p>De-duplicated candidates land here.</p></div>') +
      (shortlisted.length ? '<div class="card"><div class="card-head"><div><h3>' + shortlisted.length + " shortlisted, waiting on the manager</h3><p class=\"tiny muted\" style=\"margin-top:4px\">The manager approves the shortlist before any facts are pulled, which is what stops F2 repeating.</p></div><a class=\"btn btn-sm\" href=\"#/manager/T4\">Open the manager's view</a></div>" +
        '<div class="table-wrap"><table class="table"><thead><tr><th>Company</th><th>Rule score</th><th>Shortlisted by</th></tr></thead><tbody>' +
        shortlisted.map(function (c) {
          return "<tr><td><strong>" + esc(c.name) + '</strong><div class="rec-meta">' + esc(c.sector) + "</div></td><td>" + scoreBar(ruleScore(c)) +
            '</td><td class="tiny">' + esc(c.shortlistedBy.by) + " &middot; " + esc(fmtDate(c.shortlistedBy.at)) + "</td></tr>";
        }).join("") + "</tbody></table></div></div>" : "") +
      '<div class="notice"><strong>Why this sits here.</strong> ' + esc(ABC.steps[3].why) + "</div>" +
    "</div>";
  };

  /* ---------- T5 company facts ---------- */

  TABS["analyst:T5"] = function () {
    var todo = byStage(["approved"]);
    var done = byStage(["enriched", "scored", "verified", "exception"]);
    return '<div class="stack">' +
      '<div class="card card-pad"><div class="spread"><div><h2>Pull company facts and sources</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "The contact fields are the ones discovery does not return. Whatever the index cannot source stays blank and is flagged, and the record then fails the completeness gate rather than carrying a guess.</p></div>" +
        '<button class="btn btn-primary" data-act="pull-facts"' + (todo.length ? "" : " disabled") + ">Pull facts for " + todo.length + " approved record" + (todo.length === 1 ? "" : "s") + "</button></div></div>" +
      (todo.length ? '<div class="card"><div class="card-head"><h3>Approved, waiting on facts</h3></div><div class="table-wrap"><table class="table"><thead><tr><th>Company</th><th>Sector</th><th>Contact fields</th></tr></thead><tbody>' +
        todo.map(function (r) {
          return "<tr><td><strong>" + esc(r.name) + "</strong></td><td>" + esc(r.sector) + '</td><td class="tiny muted">' +
            (hasValue(r, "email") ? "contact already present" : "contact, role, email and phone to be pulled") + "</td></tr>";
        }).join("") + "</tbody></table></div></div>"
        : '<div class="card empty"><h4>Nothing approved and waiting</h4><p>Approved records land here. Everything already pulled is in the pipeline.</p></div>') +
      '<div class="card"><div class="card-head"><div><h3>Where the facts came from</h3><p class="tiny muted" style="margin-top:4px">Every record in the master list, with its two scores and its source count.</p></div></div>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>Record</th><th>Company</th><th>Rule score</th><th>Confidence</th><th>Sources on record</th><th>Fields holding it</th></tr></thead><tbody>' +
        state.records.filter(function (r) { return r.origin === "tracker" || r.stage !== "candidate"; }).map(function (r) {
          var set = {};
          Object.keys(r.src).forEach(function (k) { set[r.src[k].label + "|" + r.src[k].host] = 1; });
          var n = Object.keys(set).length;
          var g = gaps(r);
          return "<tr><td>" + esc(r.id) + "</td><td><button class=\"btn-quiet btn\" data-act=\"open\" data-id=\"" + r.id + "\">" + esc(r.name) + "</button></td>" +
            "<td>" + scoreBar(ruleScore(r)) + "</td><td>" + scoreBar(confidence(r)) + "</td>" +
            '<td class="num tiny">' + n + "</td>" +
            '<td class="tiny">' + (g.length ? '<span style="color:var(--red)">' + g.map(function (x) { return esc(x.label); }).join(", ") + "</span>" : '<span class="muted">none</span>') + "</td></tr>";
        }).join("") + "</tbody></table></div></div>" +
      '<div class="notice"><strong>Why this sits here.</strong> ' + esc(ABC.steps[4].why) + " Fault F4 is the reason there is a source against every single field rather than one per row.</div>" +
    "</div>";
  };

  /* ---------- T7 exceptions ---------- */

  function heldPair(r) {
    return r.held && r.held.againstId ? rec(r.held.againstId) : null;
  }

  function compareBlock(a, b) {
    var keys = ABC.requiredFields;
    return '<div class="compare"><div><h4>' + esc(a.id) + " &middot; " + esc(a.name) + "</h4>" +
      '<p class="tiny muted" style="margin-bottom:10px">Added ' + esc(a.legacy ? fmtDate(a.legacy.added) : fmtDate(a.foundBy && a.foundBy.at)) + (a.legacy ? " &middot; tracker row" : " &middot; from discovery") + "</p>" +
      '<div class="kv">' + keys.map(function (f) {
        return '<div><div class="k">' + esc(f.label) + '</div><div class="v">' + (hasValue(a, f.key) ? esc(f.key === "employees" ? fmtNum(a.employees) : a[f.key]) : '<span class="field-blank">blank</span>') +
          (a.src[f.key] ? '<span class="src">' + esc(a.src[f.key].label) + " &middot; " + esc(a.src[f.key].host) + "</span>" : "") + "</div></div>";
      }).join("") + "</div></div>" +
      '<div><h4>' + esc(b.id) + " &middot; " + esc(b.name) + "</h4>" +
      '<p class="tiny muted" style="margin-bottom:10px">' + (b.legacy ? "Added " + esc(fmtDate(b.legacy.added)) + " &middot; tracker row" : "Held on entry") + "</p>" +
      '<div class="kv">' + keys.map(function (f) {
        return '<div><div class="k">' + esc(f.label) + '</div><div class="v">' + (hasValue(b, f.key) ? esc(f.key === "employees" ? fmtNum(b.employees) : b[f.key]) : '<span class="field-blank">blank</span>') +
          (b.src[f.key] ? '<span class="src">' + esc(b.src[f.key].label) + " &middot; " + esc(b.src[f.key].host) + "</span>" : "") + "</div></div>";
      }).join("") + "</div></div></div>";
  }

  TABS["analyst:T7"] = function () {
    var held = byStage(["held"]);
    var exc = byStage(["exception"]);
    var heldCards = held.map(function (r) {
      var pair = heldPair(r);
      if (!pair) return "";
      return '<div class="card"><div class="card-head"><div><p class="eyebrow">E1 &middot; duplicate held on entry</p><h3 style="margin-top:4px">' + esc(r.name) + " and " + esc(pair.name) + "</h3>" +
        '<p class="tiny muted" style="margin-top:6px;max-width:64ch">' + esc(r.held.rule) + ". Both sides are shown with the source of each field. Nothing merges until a named decision is recorded here.</p></div></div>" +
        '<div class="card-body">' + compareBlock(pair, r) +
        '<div class="field" style="margin-top:18px"><label class="lbl" for="note-' + r.id + '">Note for the audit log (optional)</label>' +
        '<input id="note-' + r.id + '" type="text" placeholder="Why you decided this"></div>' +
        '<div class="row-tight">' +
          '<button class="btn btn-primary" data-act="e1" data-id="' + r.id + '" data-decision="merge">Merge into ' + esc(pair.id) + "</button>" +
          '<button class="btn" data-act="e1" data-id="' + r.id + '" data-decision="separate">Keep separate</button>' +
          '<button class="btn btn-danger" data-act="e1" data-id="' + r.id + '" data-decision="drop">Drop ' + esc(r.id) + "</button>" +
        "</div>" +
        '<p class="hint">Merge keeps the field with the better source: company website over directory. The survivor is ' + esc(pair.id) + ", the older record, and the duplicate is closed with a link to it.</p>" +
        "</div></div>";
    }).join("");

    var excCards = exc.map(function (r) {
      var g = gaps(r);
      var fails = ruleChecks(r).filter(function (c) { return !c.pass; });
      return '<div class="card"><div class="card-head"><div><p class="eyebrow">Exception &middot; ' + esc(r.id) + "</p><h3 style=\"margin-top:4px\">" + esc(r.name) + "</h3>" +
        '<p class="tiny muted" style="margin-top:6px">' + esc(r.exceptionWhy || "Held by the routing step") + "</p></div>" +
        '<button class="btn btn-sm" data-act="open" data-id="' + r.id + '">Open the record</button></div>' +
        '<div class="card-body">' +
        (fails.length ? '<div class="notice bad" style="margin-bottom:14px"><strong>Fails a selection rule.</strong> ' +
          fails.map(function (f) { return esc(f.label + ": " + f.detail); }).join(". ") + ". A rule cannot be argued away here: the record is dropped or it stays in the queue.</div>" : "") +
        (g.length ? '<h4 style="margin-bottom:10px">Fields holding it</h4>' + g.map(function (x) {
          return '<div class="field-row"><div class="field-label">' + esc(x.label) + '<div class="tiny muted">' + esc(x.why) + "</div></div>" +
            '<div class="field-value"><div class="row-tight">' +
              '<input type="text" id="fill-' + r.id + "-" + x.key + '" placeholder="' + (x.key === "employees" ? "Number" : "Value read from the source") + '" style="max-width:240px">' +
              '<select id="src-' + r.id + "-" + x.key + '" style="max-width:190px">' +
                ["Company website", "Business directory", "Online directory", "Industry list"].map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("") +
              "</select>" +
              '<button class="btn btn-sm" data-act="fill" data-id="' + r.id + '" data-key="' + x.key + '">Record with source</button>' +
            "</div></div></div>";
        }).join("") : "") +
        '<div class="row-tight" style="margin-top:16px">' +
          '<button class="btn btn-sm" data-act="route" data-id="' + r.id + '">Send back through routing</button>' +
          '<button class="btn btn-sm btn-danger" data-act="drop" data-id="' + r.id + '" data-why="Dropped from the exception queue">Drop this record</button>' +
        "</div></div></div>";
    }).join("");

    return '<div class="stack">' +
      '<div class="card card-pad"><h2>Resolve the exceptions</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "A duplicate gets a named decision. A missing field gets a value with a source, or the record is dropped. Nothing here can be resolved by leaving it blank.</p></div>" +
      (heldCards || excCards ? heldCards + excCards : '<div class="card empty"><h4>Nothing in the exception queue</h4><p>Records routed here by T6, and any duplicate held on entry, appear in this list.</p></div>') +
      '<div class="notice"><strong>Why this sits here.</strong> ' + esc(ABC.steps[6].why) + "</div>" +
    "</div>";
  };

  /* ---------- T1 rules ---------- */

  TABS["manager:T1"] = function () {
    var r = state.rules;
    return '<div class="stack">' +
      '<div class="card card-pad"><h2>Set the target rules for the quarter</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + esc(ABC.steps[0].why) + " Everything downstream scores against what is saved here: T4 shows it, T6 routes on it, and T9 cannot release a lead that fails it.</p></div>" +
      '<form class="card card-pad" data-form="rules">' +
        '<h4>Target sectors</h4><p class="hint" style="margin-bottom:8px">The pack names five. Untick one and every record in it fails the sector rule on the next scoring pass.</p>' +
        '<div class="grid grid-2">' + ["Manufacturing", "Automotive", "Pharmaceuticals", "Real Estate", "Retail"].map(function (s) {
          return '<label class="check"><input type="checkbox" name="sector" value="' + esc(s) + '"' + (r.sectors.indexOf(s) > -1 ? " checked" : "") + "> " + esc(s) + "</label>";
        }).join("") + "</div>" +
        '<hr><h4>Size and presence</h4>' +
        '<div class="field-row-inline" style="margin-top:10px"><div><label class="lbl" for="minEmp">Minimum employees (more than)</label>' +
          '<input id="minEmp" name="minEmployees" type="number" min="1" value="' + r.minEmployees + '"></div></div>' +
        '<label class="check"><input type="checkbox" name="india"' + (r.presence.india ? " checked" : "") + "> Has operations in India</label>" +
        '<label class="check"><input type="checkbox" name="website"' + (r.presence.website ? " checked" : "") + "> Has an identifiable company website</label>" +
        '<label class="check"><input type="checkbox" name="operating"' + (r.presence.operating ? " checked" : "") + "> Appears to be currently operating</label>" +
        '<hr><h4>Target roles</h4>' +
        '<div class="grid grid-2">' + ABC.rules.roles.map(function (s) {
          return '<label class="check"><input type="checkbox" name="role" value="' + esc(s) + '"' + (r.roles.indexOf(s) > -1 ? " checked" : "") + "> " + esc(s) + "</label>";
        }).join("") + "</div>" +
        '<div class="row" style="margin-top:20px"><button class="btn btn-primary" type="submit">Save the rules</button>' +
        '<span class="tiny muted">Last set by ' + esc(r.setBy) + " on " + esc(fmtDate(r.setAt)) + "</span></div>" +
      "</form>" +
      '<div class="notice"><strong>What the rules do.</strong> The rule score is 20 points each for sector, size, India and website, 10 for still operating and 10 for a target role. Failing any of the first five routes the record to the exception queue; a role outside the six lowers the score and shows in the fit reason, because fit is a judgement and the analyst owns it.</div>' +
    "</div>";
  };

  /* ---------- manager T4 ---------- */

  TABS["manager:T4"] = function () {
    var list = byStage(["shortlisted"]);
    return '<div class="stack">' +
      '<div class="card card-pad"><div class="spread"><div><h2>Approve the shortlist</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">The analyst sends up only the companies he wants the manager to see, with the rule score and the reason. Approval is a click, not a meeting, and it happens before any research is spent, which is the fix for F2.</p></div>' +
        (list.length ? '<button class="btn btn-primary" data-act="approve-all">Approve all ' + list.length + "</button>" : "") + "</div></div>" +
      (list.length ? '<div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>Company</th><th>Rule score</th><th>Why it fits</th><th>Shortlisted by</th><th></th></tr></thead><tbody>' +
        list.map(function (r) {
          return "<tr><td><strong>" + esc(r.name) + '</strong><div class="rec-meta">' + esc(r.sector) + " &middot; " + esc(r.location) + " &middot; " + fmtNum(r.employees) + " employees</div></td>" +
            "<td>" + scoreBar(ruleScore(r)) + "</td>" +
            '<td class="tiny">' + esc(fitShort(r)) + "</td>" +
            '<td class="tiny muted">' + esc(r.shortlistedBy.by) + "</td>" +
            '<td><button class="btn btn-sm" data-act="approve" data-id="' + r.id + '">Approve</button> ' +
            '<button class="btn btn-sm btn-quiet" data-act="reject" data-id="' + r.id + '">Reject</button></td></tr>';
        }).join("") + "</tbody></table></div></div>"
        : '<div class="card empty"><h4>Nothing waiting for approval</h4><p>Shortlisted companies appear here. Approving one releases it to research, not to Sales.</p></div>') +
      '<div class="notice"><strong>What approval is not.</strong> Approving a shortlist does not put a lead in front of Sales. That needs the specialist sign-off and the manager release in T9.</div>' +
    "</div>";
  };

  /* ---------- T9 release ---------- */

  TABS["manager:T9"] = function () {
    var ready = byStage(["verified"]);
    var blocked = state.records.filter(function (r) { return r.stage === "scored"; });
    return '<div class="stack">' +
      '<div class="card card-pad"><div class="spread"><div><h2>Release verified leads to Sales</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">Only records the specialist has signed off appear here, each with the reason it fits. Releasing stamps the batch with the manager\'s name and publishes it to the Sales view in the same action.</p></div>' +
        (ready.length ? '<button class="btn btn-primary" data-act="release-all">Release ' + ready.length + " to Sales</button>" : "") + "</div></div>" +
      (ready.length ? '<div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>Company</th><th>Why it fits</th><th>Specialist sign-off</th><th>Confidence</th></tr></thead><tbody>' +
        ready.map(function (r) {
          return "<tr><td><strong>" + esc(r.name) + '</strong><div class="rec-meta">' + esc(r.id) + " &middot; " + esc(r.sector) + "</div></td>" +
            '<td class="tiny">' + esc(fitShort(r)) + "</td>" +
            '<td class="tiny">' + esc(r.specialist.by) + " &middot; " + esc(fmtDate(r.specialist.at)) + "</td>" +
            "<td>" + scoreBar(confidence(r)) + "</td></tr>";
        }).join("") + "</tbody></table></div></div>"
        : '<div class="card empty"><h4>Nothing verified and waiting</h4><p>Records appear here after the specialist signs them off in T8.</p></div>') +
      (blocked.length ? '<div class="notice warn"><strong>' + blocked.length + " record" + (blocked.length > 1 ? "s are" : " is") + " scored but not signed off.</strong> The gate refuses to move them. They stay in the specialist's queue.</div>" : "") +
      '<div class="notice"><strong>The gate, in code.</strong> A record with a blank required field, a field with no source, or one missing either stamp cannot be released. The release button only ever sees verified records, and the action re-checks before it writes.</div>' +
    "</div>";
  };

  /* ---------- T14 week ---------- */

  function pipelineSummary() {
    var s = {
      total: state.records.filter(function (r) {
        if (r.origin === "tracker") return true;
        return ["candidate", "dropped", "rejected"].indexOf(r.stage) === -1;
      }).length,
      sales: salesVisible().length,
      exceptions: byStage(["exception", "held"]).length,
      verified: byStage(["verified"]).length,
      overdue: dueList().filter(function (x) { return x.days > 0; }).length,
      interested: salesVisible().filter(function (r) { return statusText(r).toLowerCase().indexOf("interest") > -1; }).length,
      noDate: salesVisible().filter(function (r) { return !r.nextFollowUp && (r.outcome || "").toLowerCase().indexOf("not interest") === -1; }).length
    };
    return s;
  }

  TABS["manager:T14"] = function () {
    var s = pipelineSummary();
    var interested = salesVisible().filter(function (r) { return statusText(r).toLowerCase().indexOf("interest") > -1; });
    var draft = state.proposalDraft || proposalDraft(interested[0]);
    return '<div class="stack">' +
      '<div class="card card-pad"><h2>Review the week, prepare the proposal</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "The numbers below are counted from the master list, not typed. The scope and the price stay the manager's.</p></div>" +
      '<div class="grid grid-4">' +
        statCard(s.total, "records in the master list") + statCard(s.sales, "in the Sales view") +
        statCard(s.exceptions, "exceptions open") + statCard(s.overdue, "follow-ups past their date") +
      "</div>" +
      '<div class="grid grid-2">' +
        '<div class="card card-pad"><h3>What the sheet says</h3><ul class="rule-list" style="margin-top:10px">' +
          "<li><span>" + s.verified + " verified record" + (s.verified === 1 ? "" : "s") + " waiting for release.</span></li>" +
          "<li><span>" + s.interested + " prospect" + (s.interested === 1 ? "" : "s") + " recorded as interested.</span></li>" +
          "<li><span>" + s.noDate + " live lead" + (s.noDate === 1 ? "" : "s") + " with no next date.</span></li>" +
          "<li><span>" + s.exceptions + " record" + (s.exceptions === 1 ? "" : "s") + " the process is holding.</span></li>" +
        "</ul><p class=\"hint\" style=\"margin-top:12px\">Fault F8 was seven of fifteen follow-ups past their date on 09 November and five live leads with no date. Those rows are still in the sheet exactly as the pack has them.</p></div>" +
        '<div class="card card-pad"><h3>Drafted proposal</h3>' +
          '<p class="tiny muted" style="margin-top:6px">Built from the record of ' + esc(interested[0] ? interested[0].name : "the first interested prospect") + " and the reason it fits. Edit it, then keep it as the week's draft.</p>" +
          '<div class="field" style="margin-top:12px"><textarea id="proposal" style="min-height:260px">' + esc(draft) + "</textarea></div>" +
          '<div class="row-tight"><button class="btn" data-act="save-proposal">Save draft</button>' +
          '<button class="btn btn-quiet" data-act="copy-proposal">Copy</button></div>' +
        "</div>" +
      "</div>" +
      '<div class="notice"><strong>Why the price is blank.</strong> ' + esc(ABC.steps[13].human) + ". The build drafts the shape of the proposal and stops there.</div>" +
    "</div>";
  };

  function proposalDraft(r) {
    if (!r) return "No prospect is recorded as interested yet. The draft appears here once one is.";
    var g = gaps(r);
    return [
      "Proposal draft for " + r.name,
      "",
      "Prepared by Marketing for " + (r.contact || "the contact") + (r.role ? ", " + r.role : "") + ".",
      "",
      "Why " + r.name + " fits ABC",
      fitReason(r),
      "",
      "What we propose",
      "[Scope to be confirmed with the prospect: which business services, for which teams, over what period.]",
      "",
      "Commercials",
      "[Price to be set by the Marketing Manager.]",
      "",
      "What has to be true before this is sent",
      g.length ? "- " + g.length + " field(s) still blank or unsourced on the record: " + g.map(function (x) { return x.label; }).join(", ") : "- The record is complete and signed off by the specialist.",
      "- The first contact has been made and the outcome logged.",
      "",
      "Sources on record",
      Object.keys(r.src).map(function (k) { return "- " + k + ": " + r.src[k].label + " (" + r.src[k].host + ")"; }).join("\n")
    ].join("\n");
  }

  /* ---------- T6 score and route ---------- */

  TABS["specialist:T6"] = function () {
    var todo = byStage(["enriched"]);
    var routed = state.records.filter(function (r) { return r.routed && r.routed.at; }).sort(function (a, b) { return a.routed.at < b.routed.at ? 1 : -1; });
    return '<div class="stack">' +
      '<div class="card card-pad"><div class="spread"><div><h2>Score and route each record</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "Two scores, two routes: the rule score against the ten selection rules, and the confidence score from how many sources agree. Failing either sends the record to the exception queue, not to Sales.</p></div>" +
        (todo.length ? '<button class="btn btn-primary" data-act="route-all">Score and route ' + todo.length + "</button>" : "") + "</div></div>" +
      (todo.length ? '<div class="card"><div class="card-head"><h3>Waiting to be scored</h3></div><div class="table-wrap"><table class="table"><thead><tr><th>Record</th><th>Company</th><th>Rule score</th><th>Confidence</th><th>Holding it</th></tr></thead><tbody>' +
        todo.map(function (r) {
          var g = gaps(r);
          return "<tr><td>" + esc(r.id) + "</td><td><strong>" + esc(r.name) + "</strong></td><td>" + scoreBar(ruleScore(r)) + "</td><td>" + scoreBar(confidence(r)) + "</td>" +
            '<td class="tiny">' + (g.length ? '<span style="color:var(--red)">' + esc(g.map(function (x) { return x.label; }).join(", ")) + "</span>" : '<span class="muted">nothing</span>') + "</td></tr>";
        }).join("") + "</tbody></table></div></div>"
        : '<div class="card empty"><h4>Nothing waiting to be scored</h4><p>Records arrive here after the analyst pulls their facts in T5.</p></div>') +
      (routed.length ? '<div class="card"><div class="card-head"><div><h3>What routing decided</h3><p class="tiny muted" style="margin-top:4px">' + routed.length + " records scored so far. A route is arithmetic against a written rule, so it carries no name: the decision that matters is the sign-off below.</p></div></div>" +
        '<div class="table-wrap"><table class="table"><thead><tr><th>Record</th><th>Company</th><th>Rule</th><th>Confidence</th><th>Route</th><th>Reason</th></tr></thead><tbody>' +
        routed.slice(0, 30).map(function (r) {
          var toExc = r.routed.rule < 80 || r.routed.gaps > 0 || r.routed.confidence < 70;
          return "<tr><td>" + esc(r.id) + "</td><td>" + esc(r.name) + "</td><td>" + scoreBar(r.routed.rule) + "</td><td>" + scoreBar(r.routed.confidence) + "</td>" +
            "<td>" + (toExc ? '<span class="chip chip-bad">Exception queue</span>' : '<span class="chip chip-ai">Verification queue</span>') + "</td>" +
            '<td class="tiny muted">' + esc(r.exceptionWhy || "Passed every check") + "</td></tr>";
        }).join("") + "</tbody></table></div></div>" : "") +
      '<div class="notice"><strong>Why this sits here.</strong> ' + esc(ABC.steps[5].why) + " On 09 November, L012 Local Print House sat at Approved with 75 employees in a sector ABC does not target: the old process never applied the rule. Here it fails the sector and the size check on the first pass.</div>" +
    "</div>";
  };

  /* ---------- T8 verify ---------- */

  function preChecks(r) {
    var out = [];
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email || "");
    out.push({ label: "Business email format", pass: emailOk, blocking: true,
      detail: emailOk ? r.email : (r.email ? "The email as recorded does not look like an address: " + r.email : "No email on the record") });
    var phoneOk = !r.phone || /^[+0-9][0-9 ()-]{7,}$/.test(r.phone);
    out.push({ label: "Telephone number format", pass: phoneOk, blocking: false,
      detail: r.phone ? (phoneOk ? r.phone : "Does not look like a number: " + r.phone) : "Not available, which the guidelines allow" });
    var g = gaps(r);
    out.push({ label: "Source on every field", pass: g.length === 0, blocking: true,
      detail: g.length ? g.length + " field(s) blank or unsourced: " + g.map(function (x) { return x.label; }).join(", ") : "All nine required fields carry a source" });
    var sameSite = state.records.filter(function (x) { return x.id !== r.id && x.website && r.website && x.website.toLowerCase() === r.website.toLowerCase() && x.stage !== "dropped"; });
    out.push({ label: "No other live record on the same domain", pass: sameSite.length === 0, blocking: true,
      detail: sameSite.length ? "Also on " + r.website + ": " + sameSite.map(function (x) { return x.id + " " + x.name; }).join(", ") : "Nothing else in the master list shares " + (r.website || "this domain") });
    var roleOk = state.rules.roles.indexOf(normRole(r.role)) > -1;
    out.push({ label: "Contact holds a target role", pass: roleOk, blocking: false,
      detail: roleOk ? normRole(r.role) : (r.role || "No job title") + " is outside the six target roles" });
    return out;
  }

  TABS["specialist:T8"] = function () {
    var list = byStage(["scored"]);
    var cards = list.map(function (r) {
      var checks = preChecks(r);
      var blocking = checks.filter(function (c) { return !c.pass && c.blocking; });
      return '<div class="card"><div class="card-head"><div><p class="eyebrow">' + esc(r.id) + " &middot; " + esc(r.sector) + "</p><h3 style=\"margin-top:4px\">" + esc(r.name) + "</h3>" +
        '<p class="tiny muted" style="margin-top:4px">' + esc(fitReason(r)) + "</p></div>" +
        '<div class="row-tight"><span class="chip">Rule ' + ruleScore(r) + '</span><span class="chip">Confidence ' + confidence(r) + "</span></div></div>" +
        '<div class="card-body"><ul class="rule-list">' + checks.map(function (c) {
          return '<li><span class="tick ' + (c.pass ? "tick-pass" : c.blocking ? "tick-fail" : "tick-skip") + '">' + (c.pass ? "&check;" : c.blocking ? "&times;" : "!") + "</span><span>" + esc(c.label) + ' <span class="muted">' + esc(c.detail) + "</span></span></li>";
        }).join("") + "</ul>" +
        '<div class="row-tight" style="margin-top:16px">' +
          (blocking.length
            ? '<button class="btn" disabled>Sign off blocked</button><span class="tiny muted">' + blocking.length + " blocking check" + (blocking.length > 1 ? "s" : "") + " left. Fix the field or send the record back.</span>"
            : '<button class="btn btn-primary" data-act="signoff" data-id="' + r.id + '">Sign off as verified</button><span class="tiny muted">This is the stamp that makes the record releasable.</span>') +
        "</div>" +
        '<div class="row-tight" style="margin-top:10px">' +
          '<button class="btn btn-sm" data-act="open" data-id="' + r.id + '">Open the record</button>' +
          '<button class="btn btn-sm btn-quiet" data-act="to-exception" data-id="' + r.id + '">Send back to the exception queue</button>' +
        "</div></div></div>";
    }).join("");
    return '<div class="stack">' +
      '<div class="card card-pad"><h2>Verify what matters</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "The machine pre-checks formats, sources and duplicate domains; the person signs the record off. Nothing on this page changes a field: a record that fails a check goes back, it does not get quietly corrected here.</p></div>" +
      (cards || '<div class="card empty"><h4>Nothing waiting for sign-off</h4><p>Records that pass routing arrive here.</p></div>') +
      '<div class="notice"><strong>Why this sits here.</strong> ' + esc(ABC.steps[7].why) + " The weekly audit in the guardrails starts from these stamps.</div>" +
    "</div>";
  };

  /* ---------- sales ---------- */

  function dueList() {
    return salesVisible().map(function (r) {
      var d = r.nextFollowUp ? daysOverdue(r.nextFollowUp) : null;
      return { r: r, days: d };
    }).filter(function (x) { return x.r.nextFollowUp; })
      .sort(function (a, b) { return b.days - a.days; });
  }

  function openLeads() {
    return salesVisible().filter(function (r) {
      return statusText(r).toLowerCase().indexOf("not interest") === -1;
    });
  }

  TABS["sales:T10"] = function () {
    var list = openLeads();
    var closed = salesVisible().filter(function (r) { return statusText(r).toLowerCase().indexOf("not interest") > -1; });
    return '<div class="stack">' +
      '<div class="card card-pad"><h2>Released leads</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">Only records that carry both stamps. Each one arrives with the reason it fits, so the rep is not guessing why Marketing sent it.</p></div>' +
      (list.length ? '<div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>Company</th><th>Contact</th><th>Why it fits</th><th>Last contact</th><th>Next follow-up</th><th>Status</th></tr></thead><tbody>' +
        list.map(function (r) {
          var od = r.nextFollowUp ? daysOverdue(r.nextFollowUp) : null;
          return "<tr><td><button class=\"btn btn-quiet\" data-act=\"open\" data-id=\"" + r.id + "\">" + esc(r.name) + "</button>" +
            '<div class="rec-meta">' + esc(r.sector) + " &middot; " + esc(r.location) + "</div></td>" +
            '<td class="tiny">' + esc(r.contact || "no contact") + (r.role ? '<div class="rec-meta">' + esc(r.role) + "</div>" : "") + "</td>" +
            '<td class="tiny">' + esc(fitShort(r)) + "</td>" +
            '<td class="tiny">' + (r.lastContact ? esc(fmtDate(r.lastContact)) : '<span class="muted">never</span>') + "</td>" +
            '<td class="tiny">' + (r.nextFollowUp ? esc(fmtDate(r.nextFollowUp)) + (od > 0 ? ' <span style="color:var(--red)">' + od + "d late</span>" : "") : '<span style="color:var(--red)">no date</span>') + "</td>" +
            "<td>" + esc(statusText(r)) + "</td></tr>";
        }).join("") + "</tbody></table></div></div>"
        : (closed.length ? "" : '<div class="card empty"><h4>Nothing released yet</h4><p>A lead appears here once the specialist signs it off and the manager releases it.</p></div>')) +
      (closed.length ? '<div class="card card-pad"><h3>Released but closed</h3><p class="tiny muted" style="margin-top:6px">These carry both stamps, so they are in Sales. The tracker recorded them as not interested before this process existed, and the reason travels with the record rather than the row being hidden.</p><div class="table-wrap" style="margin-top:12px"><table class="table"><thead><tr><th>Company</th><th>Contact</th><th>Status</th><th>Last contact</th></tr></thead><tbody>' +
        closed.map(function (r) {
          return "<tr><td><button class=\"btn btn-quiet\" data-act=\"open\" data-id=\"" + r.id + "\">" + esc(r.name) + "</button></td>" +
            '<td class="tiny">' + esc(r.contact || "no contact") + "</td>" +
            '<td class="tiny">' + esc(statusText(r)) + "</td>" +
            '<td class="tiny">' + (r.lastContact ? esc(fmtDate(r.lastContact)) : '<span class="muted">never</span>') + "</td></tr>";
        }).join("") + "</tbody></table></div></div>" : "") +
      '<div class="notice"><strong>Publishing is a system job.</strong> ' + esc(ABC.steps[9].why) + " Nothing in this build emails Marketing to say a lead has arrived; the row simply appears here with a date on it.</div>" +
    "</div>";
  };

  function firstContactDraft(r) {
    var role = normRole(r.role);
    return [
      "Subject: " + r.name + " and ABC",
      "",
      "Dear " + (r.contact || "Sir or Madam") + ",",
      "",
      "I am writing from ABC, a business services company working with organisations across India. " + r.name + " came up as a company we should be speaking to: " + fitReason(r).charAt(0).toLowerCase() + fitReason(r).slice(1),
      "",
      "If it is useful, I can send a short note on what we do for " + (r.sector || "similar") + " teams, and where we think " + r.name + " would get value from it. Would a 20 minute call next week work?",
      "",
      ...(r.video && r.video.link ? ["I have also recorded a short introduction for " + r.name + ", which takes twenty seconds: " + r.video.link, ""] : []),
      "Regards,",
      state.session.name || "Sales Representative",
      "ABC"
    ].join("\n");
  }

  function videoBlock(r) {
    var on = !!(r.video && r.video.on);
    var link = (r.video && r.video.link) || "";
    return '<div class="video-box">' +
      '<div class="spread" style="align-items:flex-start;gap:16px">' +
        "<div><p class=\"eyebrow\">Optional, on request</p>" +
        '<h4 style="margin-top:4px">A short introduction video</h4>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:60ch">Made in Google Flow, on ABC\'s video account, for this one prospect. The rep decides whether a company is worth it. Nothing here is switched on by default and nothing is generated unless the rep asks for it.</p></div>' +
        '<button class="btn btn-sm" data-act="video-toggle" data-id="' + r.id + '">' + (on ? "Remove from this email" : "Add a video for this account") + "</button>" +
      "</div>" +
      (on ? '<div class="video-inner">' +
        '<p class="tiny muted" style="max-width:70ch"><strong>Why only here.</strong> ' + esc(VIDEO_WHY) + "</p>" +
        '<div class="field" style="margin-top:12px"><label class="lbl" for="brief-' + r.id + '">The brief, written from the record</label>' +
        '<textarea id="brief-' + r.id + '" style="min-height:150px" readonly>' + esc(videoBrief(r)) + "</textarea></div>" +
        '<div class="row-tight" style="margin-top:10px"><button class="btn btn-sm" data-act="copy-brief" data-id="' + r.id + '">Copy the brief</button></div>' +
        '<div class="field" style="margin-top:12px"><label class="lbl" for="video-' + r.id + '">The Flow link, once it is recorded</label>' +
        '<input id="video-' + r.id + '" type="text" value="' + esc(link) + '" placeholder="https://">' +
        '<p class="hint">Pasting the link adds one line to the draft above and records who added it, on which account, and when. The email still leaves from the rep, not from here.</p></div>' +
        '<div class="row-tight"><button class="btn btn-sm" data-act="video-save" data-id="' + r.id + '">Save the link</button></div>' +
        (link ? '<p class="tiny muted" style="margin-top:8px">On the draft now: ' + esc(link) + "</p>" : "") +
      "</div>" : "") +
    "</div>";
  }

  TABS["sales:T11"] = function () {
    var fresh = openLeads().filter(function (r) { return !r.lastContact; });
    var sent = openLeads().filter(function (r) { return r.lastContact; });
    var cards = fresh.map(function (r) {
      var draft = r.draft || firstContactDraft(r);
      return '<div class="card"><div class="card-head"><div><p class="eyebrow">' + esc(r.id) + " &middot; first contact</p><h3 style=\"margin-top:4px\">" + esc(r.name) + "</h3>" +
        '<p class="tiny muted" style="margin-top:4px">Drafted from the record and the reason it fits. Edit every word before it leaves.</p></div></div>' +
        '<div class="card-body"><div class="field"><textarea id="draft-' + r.id + '" style="min-height:240px">' + esc(draft) + "</textarea></div>" +
        '<div class="row-tight"><button class="btn" data-act="copy-draft" data-id="' + r.id + '">Copy draft</button>' +
        '<button class="btn" data-act="save-draft" data-id="' + r.id + '">Save for later</button>' +
        '<button class="btn btn-primary" data-act="sent" data-id="' + r.id + '">Mark as sent today</button></div>' +
        '<p class="hint">The build does not send mail. It drafts, the rep edits and sends from ABC\'s own mail, and the rep records that it went out. That is the guardrail: AI drafts, people send.</p>' +
        videoBlock(r) +
        '<div class="notice ai" style="margin-top:14px"><strong>What the draft was built from.</strong> ' +
          esc(r.contact || "no contact") + (r.role ? ", " + esc(r.role) : "") + " &middot; " + esc(r.email || "no email") +
          ". Fit: " + esc(fitReason(r)) + ". Sources: " + esc(Object.keys(r.src).slice(0, 3).map(function (k) { return r.src[k].label; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(", ")) + ".</div>" +
        "</div></div>";
    }).join("");
    return '<div class="stack">' +
      '<div class="card card-pad"><h2>Draft and send the first contact</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">The first contact is written from the record, with the reason the company fits. The rep edits it and sends it.</p></div>' +
      (cards || '<div class="card empty"><h4>No lead is waiting for a first contact</h4><p>Every released lead has already been contacted, or nothing has been released yet.</p></div>') +
      (sent.length ? '<div class="card card-pad"><h3>Already contacted</h3><p class="tiny muted" style="margin-top:8px">' +
        sent.map(function (r) { return esc(r.name) + " &middot; " + esc(fmtDate(r.lastContact)); }).join("<br>") + "</p></div>" : "") +
    "</div>";
  };

  function parseCallNote(text) {
    var t = (text || "").toLowerCase();
    var outcome = "Contacted, no reply yet";
    if (/not interested|no need|not now|declined/.test(t)) outcome = "Not interested";
    else if (/interested|keen|wants|asked for|send (a |the )?(deck|proposal|note)/.test(t)) outcome = "Interested";
    else if (/no answer|did not pick|not reachable|voicemail|no response/.test(t)) outcome = "No answer";
    else if (/call back|call me|ring back|callback/.test(t)) outcome = "Call back requested";
    var days = 5;
    if (/next week|in a week/.test(t)) days = 7;
    if (/next month/.test(t)) days = 30;
    if (/tomorrow/.test(t)) days = 1;
    var d = new Date(); d.setDate(d.getDate() + days);
    return { outcome: outcome, next: d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) };
  }

  TABS["sales:T12"] = function () {
    var list = openLeads();
    var picked = state.logTarget ? rec(state.logTarget) : list[0];
    var parsed = state.parsedNote || null;
    return '<div class="stack">' +
      '<div class="card card-pad"><h2>Log the outcome of the call</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "Paste or type what was said; the fields are filled from it and you correct them before they are saved.</p></div>" +
      (list.length ? '<div class="card card-pad">' +
        '<div class="field"><label class="lbl" for="log-target">Which lead</label><select id="log-target">' +
          list.map(function (r) { return '<option value="' + r.id + '"' + (picked && picked.id === r.id ? " selected" : "") + ">" + esc(r.name) + " (" + esc(r.id) + ")</option>"; }).join("") +
        "</select></div>" +
        '<div class="field"><label class="lbl" for="call-note">What was said</label>' +
        '<textarea id="call-note" placeholder="Short note, in your own words">' + esc(state.callNote || "") + "</textarea>" +
        '<p class="hint">Example: spoke to Priya, wants the deck, call back next week.</p></div>' +
        '<button class="btn" data-act="parse-note">Read the note into the fields</button>' +
        (parsed ? '<div class="card-sunk" style="margin-top:18px;padding:16px;border:1px solid var(--line);border-radius:8px">' +
          '<h4 style="margin-bottom:12px">Read from the note, correct anything wrong</h4>' +
          '<div class="field-row-inline"><div><label class="lbl" for="out-outcome">Outcome</label><select id="out-outcome">' +
            ["Interested", "Not interested", "Call back requested", "No answer", "Contacted, no reply yet"].map(function (o) { return "<option" + (o === parsed.outcome ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") +
          "</select></div><div><label class=\"lbl\" for=\"out-next\">Next follow-up</label><input id=\"out-next\" type=\"date\" value=\"" + esc(parsed.next) + '"></div></div>' +
          '<div class="field"><label class="lbl" for="out-note">Note kept on the record</label><input id="out-note" type="text" value="' + esc(state.callNote || "") + '"></div>' +
          '<button class="btn btn-primary" data-act="save-outcome" data-id="' + (picked ? picked.id : "") + '">Save the outcome</button>' +
        "</div>" : "") +
      "</div>" : '<div class="card empty"><h4>No lead to log against</h4><p>Released leads appear here.</p></div>') +
      '<div class="notice"><strong>AI never sets a status.</strong> Interested, not interested and the date are saved under the rep\'s name, and the audit log records that a person set them.</div>' +
    "</div>";
  };

  TABS["sales:T13"] = function () {
    var due = dueList();
    var overdue = due.filter(function (x) { return x.days > 0; });
    var today = due.filter(function (x) { return x.days === 0; });
    var upcoming = due.filter(function (x) { return x.days < 0; }).reverse();
    var noDate = openLeads().filter(function (r) { return !r.nextFollowUp; });
    var draftFor = state.followDraftId ? rec(state.followDraftId) : null;
    function row(x) {
      var r = x.r;
      return "<tr><td><button class=\"btn btn-quiet\" data-act=\"open\" data-id=\"" + r.id + "\">" + esc(r.name) + "</button>" +
        '<div class="rec-meta">' + esc(r.contact || "") + "</div></td>" +
        '<td class="tiny">' + esc(statusText(r)) + "</td>" +
        '<td class="tiny">' + (r.nextFollowUp ? esc(fmtDate(r.nextFollowUp)) : '<span style="color:var(--red)">no date</span>') + "</td>" +
        '<td class="tiny">' + (x.days > 0 ? '<span style="color:var(--red)">' + x.days + " days late</span>" : x.days === 0 ? "due today" : "in " + (-x.days) + " days") + "</td>" +
        '<td><button class="btn btn-sm" data-act="follow-draft" data-id="' + r.id + '">Draft follow-up</button></td></tr>';
    }
    return '<div class="stack">' +
      '<div class="card card-pad"><h2>Work the follow-up list</h2>' +
        '<p class="tiny muted" style="margin-top:6px;max-width:62ch">' + "The list is counted from the dates on the records, so a missed follow-up shows up here rather than in someone\'s memory. Deciding to chase is still the rep\'s call.</p></div>" +
      '<div class="grid grid-3">' + statCard(overdue.length, "past their date") + statCard(today.length, "due today") + statCard(noDate.length, "live leads with no date") + "</div>" +
      (due.length ? '<div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>Lead</th><th>Status</th><th>Next date</th><th>Due</th><th></th></tr></thead><tbody>' +
        overdue.map(row).join("") + today.map(row).join("") + upcoming.map(row).join("") + "</tbody></table></div></div>"
        : '<div class="card empty"><h4>No dates to work</h4><p>Follow-up dates come from the calls logged in T12.</p></div>') +
      (noDate.length ? '<div class="notice warn"><strong>' + noDate.length + " live lead" + (noDate.length > 1 ? "s have" : " has") + " no next date.</strong> " +
        noDate.map(function (r) { return esc(r.name); }).join(", ") + ". The pack's tracker had five like this on 09 November. Set a date from the lead itself or log a call.</div>" : "") +
      (draftFor ? '<div class="card card-pad"><h3>Follow-up draft for ' + esc(draftFor.name) + "</h3>" +
        '<div class="field" style="margin-top:12px"><textarea id="follow-text" style="min-height:200px">' + esc(followDraft(draftFor)) + "</textarea></div>" +
        '<div class="row-tight"><button class="btn" data-act="copy-follow">Copy</button>' +
        '<button class="btn btn-primary" data-act="sent-follow" data-id="' + draftFor.id + '">Mark as sent today</button></div></div>' : "") +
      '<div class="notice"><strong>Why this sits here.</strong> ' + esc(ABC.steps[12].why) + "</div>" +
    "</div>";
  };

  function followDraft(r) {
    var last = r.lastContact ? fmtDate(r.lastContact) : "our last conversation";
    return [
      "Subject: Following up, " + r.name,
      "",
      "Dear " + (r.contact || "Sir or Madam") + ",",
      "",
      "Following " + last + ", I wanted to check where things stand on your side. " + (r.outcome ? "When we last spoke the position was: " + r.outcome.toLowerCase() + "." : ""),
      "",
      "If it helps, I can send the short note on what we do for " + (r.sector || "your") + " teams. Would a call this week suit you?",
      "",
      ...(r.video && r.video.link ? ["I have also recorded a short introduction for " + r.name + ", which takes twenty seconds: " + r.video.link, ""] : []),
      "Regards,",
      state.session.name || "Sales Representative",
      "ABC"
    ].join("\n");
  }

  /* ---------- actions ---------- */

  function sourceRank(s) {
    if (!s) return 0;
    if (s.label === "Company website") return 3;
    if (s.label === "Business directory") return 2;
    return 1;
  }

  function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }

  function runDiscover() {
    var sector = val("disc-sector");
    var found = ABC.directory.filter(function (d) { return d.sector === sector; });
    var at = nowISO();
    var made = 0;
    found.forEach(function (d) {
      var already = state.records.some(function (r) { return r.origin === "discovery" && r.name === d.name; });
      if (already) return;
      var c = candidateFromDir(d);
      c.foundBy.at = at;
      state.records.push(c);
      made++;
    });
    state.discovery = { sector: sector, at: at, by: actorName() };
    log("Discovery run", sector, made + " candidates listed, each with the directory it came from. " + found.length + " companies sit in this sector in the index.");
    save(); render();
    toast(made + " candidates listed for " + sector);
  }

  function runDedupe() {
    var cands = byStage(["candidate"]);
    var dropped = 0, held = 0, clean = 0;
    cands.forEach(function (c) {
      var m = matchFor(c);
      if (!m) { c.stage = "deduped"; clean++; return; }
      if (m.kind === "exact") {
        c.stage = "dropped";
        c.decision = { type: "dropped", by: "De-duplication", at: nowISO(), note: "Exact match with " + m.r.id + " " + m.r.name };
        dropped++;
      } else {
        c.stage = "held";
        c.held = { type: "duplicate", againstId: m.r.id, rule: m.why, raisedAt: nowISO(), source: "E1" };
        held++;
      }
    });
    log("De-duplication run", cands.length + " candidates", dropped + " exact matches dropped, " + held + " held for a named decision, " + clean + " cleared.");
    save(); render();
    toast(dropped + " dropped, " + held + " held, " + clean + " cleared");
  }

  function pullFacts() {
    var todo = byStage(["approved"]);
    var filled = 0, blank = 0;
    todo.forEach(function (r) {
      var d = ABC.directory.filter(function (x) { return x.name === r.name; })[0];
      if (!d) { r.stage = "enriched"; return; }
      var fields = ["contact", "role", "email", "phone"];
      fields.forEach(function (k) {
        if (d[k]) {
          r[k] = d[k];
          r.src[k] = { label: d.csrc || d.src, host: d.chost || d.host };
          filled++;
        } else if (!hasValue(r, k)) { blank++; }
      });
      r.history.push({ ts: nowISO(), who: actorName(), detail: "Facts pulled. " + (d.csrc || d.src) + " on " + (d.chost || d.host) + " used for the contact fields." });
      r.stage = "enriched";
    });
    log("Company facts pulled", todo.length + " records", filled + " fields filled with a source, " + blank + " left blank because the source had nothing to give.");
    save(); render();
    toast(todo.length + " records enriched, " + blank + " fields left blank");
  }

  function routeAll() {
    var todo = byStage(["enriched"]);
    var exc = 0;
    todo.forEach(function (r) { route(r); if (r.stage === "exception") exc++; });
    log("Scoring and routing run", todo.length + " records", exc + " sent to the exception queue, " + (todo.length - exc) + " cleared for verification.");
    save(); render();
    toast(todo.length - exc + " cleared, " + exc + " to the exception queue");
  }

  function signOff(id) {
    var r = rec(id);
    if (!r) return;
    var blocking = preChecks(r).filter(function (c) { return !c.pass && c.blocking; });
    if (blocking.length) { toast("Blocked: " + blocking.length + " check(s) still failing"); return; }
    r.specialist = { by: actorName(), at: nowISO() };
    r.stage = "verified";
    r.history.push({ ts: nowISO(), who: actorName(), detail: "Signed off as verified by the Data Quality Specialist." });
    log("Record signed off as verified", r.id + " " + r.name, "Contact checked, fields sourced, no blocking flags.");
    save(); render();
    toast(r.name + " signed off");
  }

  function releaseAll() {
    var ready = byStage(["verified"]);
    var done = 0;
    ready.forEach(function (r) {
      if (!r.specialist || gaps(r).length) return;
      r.manager = { by: actorName(), at: nowISO() };
      r.releasedAt = nowISO();
      r.stage = "released";
      r.history.push({ ts: nowISO(), who: actorName(), detail: "Batch signed off and released to the Sales view." });
      done++;
    });
    if (done) {
      log("Batch released to Sales", done + " record" + (done === 1 ? "" : "s"), "Both stamps in place. The Sales view updated in the same action, with no email to chase.");
      state.audit.unshift({ ts: nowISO(), who: "System", role: "system", action: "Published to the Sales view", target: done + " lead" + (done === 1 ? "" : "s"), detail: "T10: the row moved and the rep sees it on their list. A notification is a system job." });
    }
    save(); render();
    toast(done + " released to Sales");
  }

  function decideE1(id, decision) {
    var dup = rec(id);
    if (!dup || !dup.held) return;
    var pair = rec(dup.held.againstId);
    var note = val("note-" + id);
    if (decision === "merge" && pair) {
      var moved = [];
      ABC.requiredFields.forEach(function (f) {
        if (!hasValue(dup, f.key)) return;
        var better = !hasValue(pair, f.key) || sourceRank(dup.src[f.key]) > sourceRank(pair.src[f.key]);
        if (better) {
          pair[f.key] = dup[f.key];
          if (dup.src[f.key]) pair.src[f.key] = dup.src[f.key];
          moved.push(f.label);
        }
      });
      dup.stage = "dropped";
      dup.decision = { type: "merge", by: actorName(), at: nowISO(), into: pair.id, note: note };
      pair.history.push({ ts: nowISO(), who: actorName(), detail: "Merged " + dup.id + " " + dup.name + " into this record. Fields taken from the better source: " + (moved.join(", ") || "none needed") + "." });
      log("Duplicate merged", dup.id + " " + dup.name + " into " + pair.id + " " + pair.name,
        "Decision by " + actorName() + ". " + (moved.length ? "Fields taken from the duplicate: " + moved.join(", ") + ". " : "") + "The duplicate is closed with a link to " + pair.id + "." + (note ? " Note: " + note : ""));
    } else if (decision === "separate") {
      dup.stage = "enriched";
      dup.held = null;
      dup.decision = { type: "separate", by: actorName(), at: nowISO(), note: note };
      dup.history.push({ ts: nowISO(), who: actorName(), detail: "Kept separate from " + (pair ? pair.id + " " + pair.name : "the other record") + ". Both records stay in the pipeline." });
      log("Duplicate kept separate", dup.id + " " + dup.name + " and " + (pair ? pair.id : ""), "Decision by " + actorName() + ". Both records stay live." + (note ? " Note: " + note : ""));
    } else {
      dup.stage = "dropped";
      dup.held = null;
      dup.decision = { type: "drop", by: actorName(), at: nowISO(), note: note };
      dup.history.push({ ts: nowISO(), who: actorName(), detail: "Dropped as a duplicate of " + (pair ? pair.id : "another record") + "." });
      log("Duplicate dropped", dup.id + " " + dup.name, "Decision by " + actorName() + "." + (note ? " Note: " + note : ""));
    }
    save(); render();
    toast("Decision recorded against " + actorName());
  }

  function fillField(id, key) {
    var r = rec(id);
    var v = val("fill-" + id + "-" + key);
    var label = val("src-" + id + "-" + key);
    if (!v || !String(v).trim()) { toast("A value is needed, or drop the record"); return; }
    if (!label) { toast("A source is needed for every value"); return; }
    r[key] = key === "employees" ? Number(String(v).replace(/[^0-9]/g, "")) : String(v).trim();
    r.src[key] = { label: label, host: hostFor(label, r.website) };
    r.history.push({ ts: nowISO(), who: actorName(), detail: "Field recorded by hand: " + key + " from " + label + " on " + hostFor(label, r.website) + "." });
    log("Field recorded with a source", r.id + " " + r.name, key + " set from " + label + ". The value carries the source it was read from.");
    save(); render();
    toast("Field recorded with its source");
  }

  function saveOutcome(id) {
    var r = rec(id);
    if (!r) return;
    r.outcome = val("out-outcome");
    r.nextFollowUp = val("out-next");
    r.lastContact = todayISO();
    r.stage = "sales";
    var note = val("out-note");
    r.history.push({ ts: nowISO(), who: actorName(), detail: "Call logged: " + r.outcome + ". Next date " + (r.nextFollowUp ? fmtDate(r.nextFollowUp) : "none set") + "." + (note ? " Note: " + note : "") });
    log("Call outcome logged", r.id + " " + r.name, r.outcome + ", next follow-up " + (r.nextFollowUp ? fmtDate(r.nextFollowUp) : "not set") + ". Set by a person." + (note ? " Note: " + note : ""));
    state.parsedNote = null;
    state.callNote = "";
    save(); render();
    toast("Outcome saved");
  }

  function markSent(id, kind) {
    var r = rec(id);
    if (!r) return;
    var text = kind === "first" ? val("draft-" + id) : val("follow-text");
    if (text) r.draft = text;
    r.lastContact = todayISO();
    r.stage = "sales";
    if (kind === "first") {
      r.outcome = "Contacted, no reply yet";
      var d = new Date(); d.setDate(d.getDate() + 5);
      r.nextFollowUp = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
      r.history.push({ ts: nowISO(), who: actorName(), detail: "First contact sent, marked by the rep. Next date set five days out." });
      log("First contact sent", r.id + " " + r.name, "Drafted by the build, edited and sent by the rep, recorded under their name.");
    } else {
      var d2 = new Date(); d2.setDate(d2.getDate() + 7);
      r.nextFollowUp = d2.getFullYear() + "-" + pad(d2.getMonth() + 1) + "-" + pad(d2.getDate());
      r.history.push({ ts: nowISO(), who: actorName(), detail: "Follow-up sent, marked by the rep. Next date set seven days out." });
      log("Follow-up sent", r.id + " " + r.name, "Sent by the rep, next date moved a week.");
      state.followDraftId = null;
    }
    save(); render();
    toast("Recorded against " + actorName());
  }

  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("Copied"); }, function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast("Copied"); } catch (e) { toast("Copy is not available in this browser"); }
    document.body.removeChild(ta);
  }

  /* ---------- wiring ---------- */

  function closeDrawer() { document.getElementById("drawer-root").innerHTML = ""; }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (!el) return;
    var act = el.getAttribute("data-act");
    var id = el.getAttribute("data-id");
    if ((act === "close-drawer" || act === "close-steps") && e.target !== el) return;

    switch (act) {
      case "signin": go("#/" + el.getAttribute("data-role") + "/" + defaultTab(el.getAttribute("data-role"))); break;
      case "do-signin": {
        var role = el.getAttribute("data-role");
        var name = (val("signin-name") || "").trim() || ABC.roles.filter(function (r) { return r.id === role; })[0].name;
        state.person = name;
        state.session = { role: role, name: name };
        save(); render(); toast("Signed in as " + name);
        break;
      }
      case "switch-role":
        state.session = { role: null, name: state.person }; save(); go("#/"); render(); break;
      case "sign-out":
        state.person = null; state.session = { role: null, name: null }; save(); go("#/"); render();
        toast("Signed out"); break;
      case "open-steps": openSteps(); break;
      case "close-steps": closeSteps(); break;
      case "reset":
        if (confirm("Reset the master list to the fifteen tracker rows and eight sample records of 09 November? Every decision made here is cleared.")) {
          try { localStorage.removeItem(KEY); localStorage.removeItem("abc-last-route"); } catch (e) {}
          scrollMem = {}; lastHash = null;
          state = freshState(); save(); go("#/"); render(); toast("Back to the pack, nothing kept");
        }
        break;
      case "discover": runDiscover(); break;
      case "dedupe": runDedupe(); break;
      case "shortlist": {
        var r1 = rec(id);
        r1.stage = "shortlisted";
        r1.shortlistedBy = { by: actorName(), at: nowISO() };
        r1.history.push({ ts: nowISO(), who: actorName(), detail: "Shortlisted for the manager, with a rule score of " + ruleScore(r1) + "." });
        log("Shortlisted", r1.id + " " + r1.name, "Rule score " + ruleScore(r1) + ". " + fitReason(r1));
        save(); render(); toast("Shortlisted");
        break;
      }
      case "drop": {
        var r2 = rec(id);
        r2.stage = "dropped";
        r2.decision = { type: "drop", by: actorName(), at: nowISO(), note: el.getAttribute("data-why") || "" };
        r2.history.push({ ts: nowISO(), who: actorName(), detail: "Dropped: " + (el.getAttribute("data-why") || "no reason given") + "." });
        log("Record dropped", r2.id + " " + r2.name, el.getAttribute("data-why") || "");
        save(); render(); toast("Dropped");
        break;
      }
      case "approve": {
        var r3 = rec(id);
        r3.stage = "approved";
        r3.approvedBy = { by: actorName(), at: nowISO() };
        r3.history.push({ ts: nowISO(), who: actorName(), detail: "Shortlist approved. Research may now be spent on it." });
        log("Shortlist approved", r3.id + " " + r3.name, "Approved by the Marketing Manager. Released to research, not to Sales.");
        save(); render(); toast("Approved for research");
        break;
      }
      case "approve-all": {
        var list = byStage(["shortlisted"]);
        list.forEach(function (r) {
          r.stage = "approved";
          r.approvedBy = { by: actorName(), at: nowISO() };
          r.history.push({ ts: nowISO(), who: actorName(), detail: "Shortlist approved in a batch." });
        });
        log("Shortlist approved", list.length + " records", "Batch approval by the Marketing Manager.");
        save(); render(); toast(list.length + " approved");
        break;
      }
      case "reject": {
        var r4 = rec(id);
        r4.stage = "rejected";
        r4.history.push({ ts: nowISO(), who: actorName(), detail: "Rejected by the manager before any research was spent." });
        log("Shortlist rejected", r4.id + " " + r4.name, "Rejected by the Marketing Manager. This is the work F2 says used to be wasted.");
        save(); render(); toast("Rejected");
        break;
      }
      case "pull-facts": pullFacts(); break;
      case "route-all": routeAll(); break;
      case "route": {
        var r5 = rec(id);
        route(r5);
        log("Routed", r5.id + " " + r5.name, r5.stage === "exception" ? "To the exception queue: " + r5.exceptionWhy : "Cleared for verification.");
        save(); render();
        break;
      }
      case "to-exception": {
        var r6 = rec(id);
        r6.stage = "exception";
        r6.exceptionWhy = "Sent back by the specialist for another look";
        r6.history.push({ ts: nowISO(), who: actorName(), detail: "Sent back to the exception queue." });
        log("Sent back", r6.id + " " + r6.name, "The specialist did not sign it off.");
        save(); render(); toast("Sent back");
        break;
      }
      case "signoff": signOff(id); break;
      case "release-all": releaseAll(); break;
      case "e1": decideE1(id, el.getAttribute("data-decision")); break;
      case "fill": fillField(id, el.getAttribute("data-key")); break;
      case "open": openDrawer(id); break;
      case "close-drawer": closeDrawer(); break;
      case "copy-draft": copyText(val("draft-" + id)); break;
      case "video-toggle": {
        var rv = rec(id);
        if (!rv) return;
        rv.video = rv.video && rv.video.on ? { on: false, link: rv.video.link || "" } : { on: true, link: (rv.video && rv.video.link) || "" };
        log(rv.video.on ? "Introduction video added to the first contact" : "Introduction video removed from the first contact",
          id + " " + rv.name, rv.video.on ? "Chosen by the rep on the ABC video account. Offered on request only: " + VIDEO_WHY : "Back to the standard email.");
        save(); render();
        break;
      }
      case "copy-brief": copyText(val("brief-" + id)); break;
      case "video-save": {
        var rw = rec(id);
        if (!rw) return;
        rw.video = { on: true, link: (val("video-" + id) || "").trim(), by: actorName(), at: nowISO() };
        if (rw.draft === undefined || rw.draft === "") rw.draft = firstContactDraft(rw);
        log("Introduction video link recorded", id + " " + rw.name, "Added by the rep on the ABC video account. The email still leaves from the rep.");
        save(); render(); toast("Video link saved to the draft");
        break;
      }
      case "save-draft": {
        var r7 = rec(id); r7.draft = val("draft-" + id);
        save(); toast("Draft saved");
        break;
      }
      case "sent": markSent(id, "first"); break;
      case "parse-note": {
        state.callNote = val("call-note");
        state.logTarget = val("log-target");
        state.parsedNote = parseCallNote(state.callNote);
        save(); render();
        break;
      }
      case "save-outcome": saveOutcome(id); break;
      case "follow-draft": state.followDraftId = id; save(); render(); break;
      case "copy-follow": copyText(val("follow-text")); break;
      case "sent-follow": markSent(id, "follow"); break;
      case "save-proposal": state.proposalDraft = val("proposal"); save(); toast("Draft kept for the week"); break;
      case "copy-proposal": copyText(val("proposal")); break;
    }
  });

  document.addEventListener("submit", function (e) {
    var form = e.target.closest('[data-form="rules"]');
    if (!form) return;
    e.preventDefault();
    var sectors = [], roles = [];
    form.querySelectorAll('input[name="sector"]:checked').forEach(function (i) { sectors.push(i.value); });
    form.querySelectorAll('input[name="role"]:checked').forEach(function (i) { roles.push(i.value); });
    state.rules.sectors = sectors;
    state.rules.roles = roles;
    state.rules.minEmployees = Number(val("minEmp")) || 200;
    state.rules.presence = {
      india: !!form.querySelector('input[name="india"]').checked,
      website: !!form.querySelector('input[name="website"]').checked,
      operating: !!form.querySelector('input[name="operating"]').checked
    };
    state.rules.setBy = actorName();
    state.rules.setAt = nowISO();
    var rerouted = 0;
    state.records.forEach(function (r) {
      if (["enriched", "scored", "exception"].indexOf(r.stage) > -1) { route(r); rerouted++; }
    });
    log("Rules changed", sectors.length + " sectors, " + roles.length + " roles, more than " + state.rules.minEmployees + " employees",
      "Set by the Marketing Manager. " + rerouted + " records re-scored against the new rules.");
    save(); render(); toast("Rules saved, " + rerouted + " records re-scored");
  });

  window.addEventListener("hashchange", render);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSteps();
  });

  state = load() || freshState();

  if (!location.hash) {
    var resume = null;
    try { resume = localStorage.getItem("abc-last-route"); } catch (e) {}
    if (resume) { location.replace(resume); }
  }
  if (!state.proposalDraft) {
    var interestedNow = state.records.filter(function (r) { return r.specialist && r.manager && statusText(r).toLowerCase().indexOf("interest") > -1; })[0];
    state.proposalDraft = proposalDraft(interestedNow);
  }
  render();
})();
