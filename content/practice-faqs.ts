import { faqPictures } from "@/content/faqs";

export const practiceHubFaq = {
  heading: ["Find the right", "legal support."],
  description:
    "Understand our areas of practice and what to share when you first get in touch.",
  items: [
    {
      id: "coverage",
      media: faqPictures["practice-areas"],
      question: "Which practice areas does the firm cover?",
      answer:
        "Explore the nine practice areas above for more detail on the firm’s services and the support relevant to your matter.",
    },
    {
      id: "overlap",
      question: "What if my matter involves more than one practice area?",
      answer:
        "Describe the whole matter in one enquiry. You do not need to divide it into separate practice areas.",
    },
    {
      id: "clients",
      question: "Do you advise corporate and public sector clients?",
      answer:
        "Yes. We advise businesses, institutions and individuals, with experience across both the public and private sectors.",
    },
    {
      id: "lawyer",
      question: "Do I need to choose a lawyer before making an enquiry?",
      answer:
        "No. Tell us what you need help with, and the team will match you with the right practice.",
    },
    {
      id: "prepare",
      question: "What should I prepare for the first conversation?",
      answer:
        "A brief summary of your matter, the parties involved and any important dates. Keep confidential documents and sensitive details until the team asks for them.",
    },
  ],
};
