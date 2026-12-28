import { hasText } from "@/lib/content";
import { contact } from "@/content/contact";

export type Faq = {
  id: string;
  question: string;
  answer: string;
  media?: { src: string | null; alt: string };
};

export const faqIntro = {
  eyebrow: "Frequently asked questions",
  heading: ["Clarity before", "your next step."],
  description:
    "Practical answers to help you understand our services and start a conversation with the right team.",
};

/** The picture beside each page's first answer until the firm adds its own. */
export const faqPictures = {
  home: {
    src: "/images/faqs/law-reports.webp",
    alt: "Shelves of bound law reports",
  },
  firm: {
    src: "/images/firm/meeting-room.webp",
    alt: "A bright meeting room with tan leather chairs",
  },
  "practice-areas": {
    src: "/images/faqs/bound-volumes.webp",
    alt: "A row of old bound volumes",
  },
  insights: {
    src: "/images/insights/working-papers.jpg",
    alt: "Working papers on a desk",
  },
  contact: {
    src: "/images/faqs/pen-and-notebook.webp",
    alt: "A pen on an open notebook",
  },
};

// Sanity can later supply this same ordered record shape.
// Avoid unconfirmed fees, turnaround times and engagement promises.
export const faqs: Faq[] = [
  {
    id: "services",
    question: "What legal services does the firm offer?",
    answer:
      "Explore our nine practice areas for the services relevant to your business, institution or individual matter.",
    media: faqPictures.home,
  },
  {
    id: "enquiry",
    question: "What should I include in my enquiry?",
    answer:
      "A short summary of your matter, the people or organisations involved, any important dates and your preferred contact details are a helpful starting point. You can share an overview first and ask which supporting documents would be useful.",
  },
  {
    id: "practice-area",
    question: "Do I need to know which practice area I need?",
    answer:
      "You can describe what you need help with in your own words. Our practice areas provide a useful starting point if you would like to explore the firm’s services before getting in touch.",
  },
  {
    id: "fees",
    question: "How are legal fees discussed?",
    answer:
      "Fees are best discussed in the context of your particular matter. When making an enquiry, ask about the scope of work, the basis of charging and any anticipated additional costs so you can understand the proposed arrangement.",
  },
  {
    id: "clients",
    question: "Do you work with corporate and institutional clients?",
    answer:
      "Yes. Our practice supports businesses and institutions as well as individuals, with experience across both public and private sectors. Tell us about your organisation and the matter you would like to discuss.",
  },
];

export type FaqIntro = typeof faqIntro;

/** FAQs ready to render (question and answer are both required). */
export function visibleFaqs(items: readonly Faq[]) {
  return items.filter((item) => hasText(item.question) && hasText(item.answer));
}

export const firmFaqIntro: FaqIntro = {
  ...faqIntro,
  heading: ["Get to know", "the firm."],
  description:
    "Our origins, our approach and the people behind more than three decades of legal practice.",
};

// The design supplies only the first answer. The others reuse wording from the
// site; the firm will review them.
export const firmFaqs: Faq[] = [
  {
    id: "firm-established",
    question: "When was Dikko & Mahmoud established?",
    answer:
      "The firm was founded in 1993 by A.B. Mahmoud and the late A.B. Dikko, former Attorneys General of Kano and Kebbi States respectively. Their public service experience forms part of the foundation of the practice.",
    media: faqPictures.firm,
  },
  {
    id: "firm-principles",
    question: "What principles guide the firm?",
    answer:
      "Transparency, accountability, efficiency and professionalism guide the way we work.",
  },
  {
    id: "firm-clients",
    question: "Who does the firm advise?",
    answer:
      "We advise businesses, institutions and individuals, with experience across both the public and private sectors.",
  },
  {
    id: "firm-offices",
    question: "Where does the firm have offices?",
    answer:
      "We have offices in Abuja and Kano, and a liaison office in Lagos. Our Contact page has the address and directions for each.",
  },
  {
    id: "firm-lawyers",
    question: "How can I learn more about your lawyers?",
    answer: "Visit Our People to see our lawyers and read their profiles.",
  },
];

export const contactFaqIntro: FaqIntro = {
  ...faqIntro,
  heading: ["Before you", "get in touch."],
  description:
    "A few practical details to help you prepare your enquiry or arrange a visit.",
};

// Draft wording; the firm still has to approve it.
export const contactFaqs: Faq[] = [
  {
    id: "contact-include",
    question: "What should I include in my initial enquiry?",
    answer:
      "Share your contact details, a brief summary of your matter, the parties involved and any important dates. Keep confidential documents and sensitive information for a later conversation with our team.",
    media: faqPictures.contact,
  },
  {
    id: "contact-documents",
    question: "Should I send confidential documents through the form?",
    answer:
      "No. Keep documents and sensitive details for a later conversation with the team.",
  },
  {
    id: "contact-meeting",
    question: "How do I arrange an office meeting?",
    answer: "Contact our team to arrange a meeting before your visit.",
  },
  {
    id: "contact-email",
    question: "Can I email the firm directly?",
    answer: `Yes. Send general enquiries to ${contact.email}.`,
  },
  {
    id: "contact-practice",
    question: "Do I need to choose a practice area?",
    answer:
      "No. Choose “A legal matter” and leave the area of law blank if you are unsure. The team will match you with the right practice.",
  },
];
