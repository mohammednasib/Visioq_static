// Company-wide content shared by the header, footer, and contact sections.
// Contact details are the ones already used by the live site (structured data,
// WhatsApp); the Figma file shows placeholder values in the same slots.

export const CONTACT = {
  company: "VisioQ W.L.L.",
  // Office address, one entry per printed line (the pages add the commas and full stop).
  addressLines: ["Buzwair Building 53, 2nd Floor", "Street 330, Rawdat Al Khail"],
  city: "Zone 25, Al Mansoura, Doha, Qatar",
  // Contact page map: the pin position (latitude,longitude of the VisioQ listing
  // on Google Maps) and the link the caption under the map opens.
  mapPin: "25.2719307,51.527441",
  mapLink: "https://maps.app.goo.gl/qJVUmDUeQiTY91odA",
  phone: "+974 4498 0715",
  phoneHref: "tel:+97444980715",
  email: "info@visioq.qa",
  hours: "Sun–Thu · 8:00–17:00",
  whatsapp: "97444980715",
  whatsappMessage: "Hello VisioQ! I'd like to know more about your services.",
};

export const ADDRESS_ONE_LINE = [...CONTACT.addressLines, CONTACT.city].join(", ");

// Leave a URL empty to hide that icon.
export const SOCIALS = [
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/visioq" },
  { key: "instagram", label: "Instagram", href: "" },
  { key: "facebook", label: "Facebook", href: "https://www.facebook.com/visioq.qa" },
];

export const SERVICE_GROUPS = [
  {
    label: "Security Solutions",
    path: "/services/security",
    items: [
      { label: "CCTV Surveillance", path: "/services/cctv" },
      { label: "Access Control", path: "/services/access" },
      { label: "Security Alarm System", path: "/services/alarm" },
      { label: "Automatic Vehicle Locating System", path: "/services/avls" },
      { label: "Time Attendance", path: "/services/time-attendance" },
      { label: "People Counting", path: "/services/people-counting" },
    ],
  },
  {
    label: "Audio Visual Solutions",
    path: "/services/av",
    items: [
      { label: "Public Address System", path: "/services/av/public-address" },
      { label: "Background Music System", path: "/services/av/bgm" },
    ],
  },
  {
    label: "ELV Solutions",
    path: "/services/elv",
    items: [
      { label: "WiFi Solutions", path: "/services/elv/wifi" },
      { label: "Data Networking", path: "/services/elv/data-networking" },
      { label: "Telephone Systems", path: "/services/elv/telephone" },
      { label: "Master Call System", path: "/services/elv/master-call-system" },
      { label: "Parking Guidance System", path: "/services/elv/parking-guidance" },
      { label: "Parking Management System", path: "/services/elv/parking-management" },
      { label: "Structured Cabling System", path: "/services/physical/structured-cabling" },
    ],
  },
  {
    label: "Physical Security",
    path: "/services/physical",
    items: [
      { label: "Barrier Gate", path: "/services/physical/barrier-gate" },
      { label: "Speed Gate", path: "/services/physical/speed-gate" },
      { label: "Turnstiles", path: "/services/physical/turnstiles" },
      { label: "Bollards", path: "/services/physical/bollards" },
      { label: "Road Blockers", path: "/services/physical/road-blockers" },
    ],
  },
];

export const MEDIA_LINKS = [
  { label: "News & Events", path: "/media/news" },
  { label: "Projects", path: "/media/projects" },
];

export const NAV_ITEMS = [
  { label: "Home", path: "/" },
  { label: "About Us", path: "/about" },
  { label: "Services", key: "services", match: "/services" },
  { label: "Media", key: "media", match: "/media" },
  { label: "Contacts", path: "/contact" },
];

export const SERVICE_OPTIONS = [
  "Security Solutions",
  "Audio Visual Solutions",
  "ELV Solutions",
  "Physical Security",
  "Not sure yet",
];

// No Terms & Conditions page exists yet; set `path` to show the link.
export const LEGAL_LINKS = [
  { label: "Privacy Policy", path: "/privacy-policy" },
  { label: "Terms & Conditions", path: "" },
  { label: "Sitemap", href: "/sitemap.xml" },
];

export const FOOTER_COLUMNS = [
  {
    heading: "Company",
    links: [
      { label: "Home", path: "/" },
      { label: "About Us", path: "/about" },
      { label: "Media", path: "/media/news" },
      { label: "Contacts", path: "/contact" },
    ],
  },
  {
    heading: "Solutions",
    links: SERVICE_GROUPS.map(({ label, path }) => ({ label, path })),
  },
  {
    heading: "Support",
    links: [
      { label: "Login", action: "login" },
      { label: "Request a Quote", path: "/contact" },
      ...LEGAL_LINKS.filter((l) => l.label !== "Sitemap"),
    ],
  },
];
