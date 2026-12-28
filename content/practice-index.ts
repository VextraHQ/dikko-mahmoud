// Public catalogue: safe for navigation, Home and future form client bundles.
export const practiceCategories = [
  "Contentious",
  "Transactional",
  "Advisory",
] as const;

type PracticeCategory = (typeof practiceCategories)[number];

export type PracticeSummary = {
  slug: string;
  title: string;
  category: PracticeCategory;
  summary: string;
  /** Stock until the firm supplies its own; a CMS picture replaces it. */
  image?: { src: string; alt: string };
};

export const practiceIndex: PracticeSummary[] = [
  {
    slug: "corporate-commercial-advisory",
    title: "Corporate & Commercial Advisory",
    category: "Advisory",
    summary:
      "Strategic legal guidance for businesses navigating contracts, commercial relationships and complex legal decisions.",
    image: {
      src: "/images/practices/corporate-commercial-advisory.webp",
      alt: "Two people working together at a small table beside tall office windows",
    },
  },
  {
    slug: "corporate-governance-compliance-secretarial",
    title: "Corporate Governance, Compliance & Secretarial Services",
    category: "Advisory",
    summary:
      "Helping organisations strengthen governance, meet regulatory requirements and manage their statutory and corporate responsibilities.",
    image: {
      src: "/images/practices/corporate-governance-compliance-secretarial.webp",
      alt: "A curved boardroom table and empty chairs seen from above",
    },
  },
  {
    slug: "mergers-acquisitions-due-diligence",
    title: "Mergers, Acquisitions & Due Diligence",
    category: "Transactional",
    summary:
      "Legal support for acquisitions, investments, business combinations and strategic transactions.",
    image: {
      src: "/images/practices/mergers-acquisitions-due-diligence.webp",
      alt: "Two tall buildings joined by a high bridge",
    },
  },
  {
    slug: "projects-joint-ventures-finance",
    title: "Projects, Joint Ventures & Finance",
    category: "Advisory",
    summary:
      "Structuring projects, partnerships and financing arrangements from initial negotiation through documentation.",
    image: {
      src: "/images/practices/projects-joint-ventures-finance.webp",
      alt: "A long bridge under construction over open water",
    },
  },
  {
    slug: "litigation-dispute-resolution",
    title: "Litigation & Dispute Resolution",
    category: "Contentious",
    summary:
      "Resolving disputes through litigation, arbitration, negotiation and alternative dispute resolution.",
    image: {
      src: "/images/practices/litigation-dispute-resolution.webp",
      alt: "An empty wood-panelled courtroom",
    },
  },
  {
    slug: "energy-oil-gas",
    title: "Energy, Oil & Gas",
    category: "Transactional",
    summary:
      "Legal advisory for businesses operating within energy, petroleum and related industries.",
    image: {
      src: "/images/practices/energy-oil-gas.webp",
      alt: "An offshore platform and a crane vessel at sunrise",
    },
  },
  {
    slug: "intellectual-property-technology",
    title: "Intellectual Property & Technology",
    category: "Advisory",
    summary:
      "Protecting intellectual property and advising clients on legal matters arising from technology and innovation.",
    image: {
      src: "/images/practices/intellectual-property-technology.webp",
      alt: "Close view of a dark blue circuit board with gold contacts",
    },
  },
  {
    slug: "real-estate-asset-protection",
    title: "Real Estate & Asset Protection",
    category: "Transactional",
    summary:
      "Legal guidance concerning property interests, transactions and the protection of valuable assets.",
    image: {
      src: "/images/practices/real-estate-asset-protection.webp",
      alt: "A modern apartment building against a dark sky",
    },
  },
  {
    slug: "government-policy-advisory",
    title: "Government & Policy Advisory",
    category: "Advisory",
    summary:
      "Advising organisations on government policy, regulatory developments and public-sector engagement.",
    image: {
      src: "/images/practices/government-policy-advisory.webp",
      alt: "A white gateway with Nigeria’s flag and coat of arms",
    },
  },
];

export const practiceCopy = {
  heroEyebrow: "Our expertise",
  heroHeading: ["Legal expertise.", "Built around your needs."],
  heroDescription:
    "Explore our connected practice areas. Find clear guidance on the work we do, the services available and how we can help with your matter.",
  heroImage: {
    src: "/images/practices/hero.webp",
    alt: "A long law library reading room",
  },
  eyebrow: "Our practices",
  heading: ["Find the support you", "need."],
  introduction:
    "Whether you are building a business, protecting an investment or resolving a dispute, we provide clear legal guidance to help you understand your options and take the next step.",
  description:
    "Our practice areas support businesses, individuals, investors and public institutions. Explore the services below to find the expertise relevant to your needs.",
  servicesAction: "Services in this practice",
  exploreAction: "Explore this practice",
  enquiryAction: "Make an enquiry",
  menuEyebrow: "Our expertise",
  menuHeading: ["Our practice", "areas."],
  menuDescription: "Browse our areas of practice and the services within each.",
  menuAction: "View all practice areas",
  servicePending:
    "This information is being updated. Please contact our team for further details.",
  detailPending:
    "Information about this practice is being updated. Please contact our team for further details.",
  needsEyebrow: "Your needs",
  servicesEyebrow: "Legal support",
  servicesHeading: "How we can help.",
  servicesLabel: "How we can help",
  servicesDescription:
    "Explore the services within this practice, then speak with us about the support your matter requires.",
  experienceEyebrow: "Selected experience",
  experiencePreviewNote: "Visual preview · client consent pending",
  experienceHeading: "Relevant work. Practical perspective.",
  experienceDescription:
    "A selection of matters showing the work we have undertaken and the legal services involved.",
  peopleHeading: "Our people",
  peopleEyebrow: "The team",
  nextPracticeLabel: "Next practice",
  workingEyebrow: "Working together",
  workingDescription:
    "Our process is adapted to the matter, its complexity and your priorities.",
  smeHeading: "SME retainer",
  smeDescription: "Explore the Advisory and Secretarial retainer tracks.",
  smeAction: "Explore SME retainer",
  sidebarHeading: "In this practice",
  contactHeading: "Your contact",
  contactDescription: "Speak with our team about your matter.",
  overviewHeading: "About this practice",
  homeLabel: "Home",
  hubLabel: "Practice areas",
};

/** The practice after `slug` in index order, wrapping from the last to the first. */
export function getNextPractice(slug: string) {
  const index = practiceIndex.findIndex((practice) => practice.slug === slug);
  if (index === -1) return undefined;
  const nextIndex = (index + 1) % practiceIndex.length;
  return { practice: practiceIndex[nextIndex], index: nextIndex };
}

/**
 * The Contact form's area-of-law choices. Uncertainty is not a tenth
 * practice: visitors who are unsure leave the choice blank.
 */
export const practiceEnquiryOptions = practiceIndex.map((practice) => ({
  value: practice.slug,
  label: practice.title,
}));

/** The stock picture shown until the CMS holds the firm's own. */
export function practiceImage(slug: string) {
  return practiceIndex.find((practice) => practice.slug === slug)?.image;
}

/** A practice's title from its slug, or undefined when it is unknown. */
export function practiceTitle(slug: string) {
  return practiceIndex.find((practice) => practice.slug === slug)?.title;
}
