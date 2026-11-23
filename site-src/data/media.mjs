// News and project entries shown on /media/news and /media/projects.
// These are the sample entries from the Figma design — replace them with real
// updates and case studies before publishing.

export const NEWS_FILTERS = [
  { key: "all", label: "All" },
  { key: "project", label: "Projects" },
  { key: "insight", label: "Insights" },
  { key: "event", label: "Events" },
];

export const NEWS = [
  { type: "project", tag: "Project", date: "12 Sep 2026", title: "Enterprise CCTV modernization completed" },
  { type: "insight", tag: "Insight", date: "11 Sep 2026", title: "Designing clearer emergency audio" },
  { type: "company", tag: "Company", date: "10 Sep 2026", title: "VisioQ expands 24/7 support capability" },
  { type: "project", tag: "Project", date: "9 Sep 2026", title: "Meet our team at Project Qatar" },
  { type: "insight", tag: "Insight", date: "8 Sep 2026", title: "What reliable WiFi starts with" },
  { type: "company", tag: "Company", date: "7 Sep 2026", title: "Smarter parking guidance for mixed-use arrival" },
];

export const PROJECT_STATS = ["1000+ Projects", "4 Disciplines", "10+ Years", "24/7 Support"];

export const PROJECT_FILTERS = [
  { key: "all", label: "All" },
  { key: "security", label: "Security" },
  { key: "av", label: "AV" },
  { key: "elv", label: "ELV" },
  { key: "physical", label: "Physical" },
];

const PROJECT_SUMMARY = "Doha, Qatar · Integrated design, delivery, testing, and documented handover.";

export const PROJECTS = [
  { discipline: "security", sector: "Commercial", title: "Enterprise security modernization", summary: PROJECT_SUMMARY },
  { discipline: "av", sector: "Audio Visual", title: "Connected meeting environments", summary: PROJECT_SUMMARY },
  { discipline: "elv", sector: "ELV", title: "Resilient digital backbone", summary: PROJECT_SUMMARY },
  { discipline: "physical", sector: "Physical", title: "Protected executive arrival", summary: PROJECT_SUMMARY },
  { discipline: "elv", sector: "Parking", title: "Frictionless parking operations", summary: PROJECT_SUMMARY },
  { discipline: "av", sector: "Hospitality", title: "Guest-first connected experience", summary: PROJECT_SUMMARY },
];
