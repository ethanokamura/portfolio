const TYPE_LABELS = { work: "Work", ship: "Ship", learn: "Learn", life: "Life" };
const NO_YEAR_HEADING = "The beginning";

function sortKey(entry) {
  if (entry.sort) return entry.sort;
  return /^\d{4}/.test(entry.when || "") ? entry.when : "";
}

function yearOf(entry) {
  const key = sortKey(entry);
  return /^\d{4}/.test(key) ? key.slice(0, 4) : null;
}

function linkLabel(href) {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

function renderEntry(entry, isLatest) {
  const li = document.createElement("li");
  if (isLatest) li.setAttribute("aria-current", "true");

  const when = document.createElement("p");
  when.className = "timeline-when";
  if (entry.sort) {
    const time = document.createElement("time");
    time.setAttribute("datetime", entry.sort);
    time.textContent = entry.when;
    when.appendChild(time);
  } else {
    when.appendChild(document.createTextNode(entry.when));
  }
  const badge = document.createElement("span");
  badge.className = "badge badge-outline badge-mono";
  badge.textContent = TYPE_LABELS[entry.type] || entry.type;
  when.appendChild(badge);
  li.appendChild(when);

  const body = document.createElement("article");
  body.className = "timeline-body docs-changelog-entry";
  const title = document.createElement("h3");
  title.textContent = entry.title;
  body.appendChild(title);
  const text = document.createElement("p");
  text.textContent = entry.body;
  body.appendChild(text);
  if (entry.link) {
    const linkLine = document.createElement("p");
    const link = document.createElement("a");
    link.className = "link";
    link.href = entry.link;
    link.textContent = linkLabel(entry.link);
    linkLine.appendChild(link);
    body.appendChild(linkLine);
  }
  li.appendChild(body);
  return li;
}

async function loadTimeline() {
  const container = document.getElementById("changelog");
  if (!container) return;
  let data;
  try {
    const res = await fetch("./timeline.json");
    data = await res.json();
  } catch {
    return;
  }
  const entries = (data.entries || []).slice().sort((a, b) => {
    const ka = sortKey(a);
    const kb = sortKey(b);
    return ka < kb ? 1 : ka > kb ? -1 : 0;
  });

  const groups = [];
  for (const entry of entries) {
    const year = yearOf(entry);
    const last = groups[groups.length - 1];
    if (last && last.year === year) last.entries.push(entry);
    else groups.push({ year, entries: [entry] });
  }

  let latest = true;
  for (const group of groups) {
    const heading = document.createElement("h3");
    heading.className = "eyebrow-mono";
    heading.textContent = group.year ?? NO_YEAR_HEADING;
    container.appendChild(heading);

    const ol = document.createElement("ol");
    ol.className = "timeline timeline-dated";
    for (const entry of group.entries) {
      ol.appendChild(renderEntry(entry, latest));
      latest = false;
    }
    container.appendChild(ol);
  }
}

function setStat(id, value) {
  const el = document.getElementById(id);
  if (el && typeof value === "number") el.textContent = value.toLocaleString("en-US");
}

async function loadStats() {
  try {
    const res = await fetch("/api/stats");
    if (!res.ok) return;
    const stats = await res.json();
    setStat("stat-repos", stats.repos);
    setStat("stat-commits", stats.commits);
    setStat("stat-last12", stats.last12);
  } catch {
    // keep the static fallbacks in the HTML
  }
}

loadTimeline();
loadStats();