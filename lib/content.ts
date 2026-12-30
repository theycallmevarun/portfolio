export const site = {
  name: "Varun Rana",
  email: "theycallmevarrun@gmail.com",
  linkedin: "https://www.linkedin.com/in/rvaruncs",
};

export const nav = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

export const intro =
  "Based in Bengaluru. I like trying new stacks and finding out how computers work underneath.";

export const about =
  "I joined as an intern in 2025 and stayed. I like trying new tech stacks, and lately I’ve been getting into low-level languages and system architecture.";

// Oldest first. Each step stands taller than the one before it.
export const steps: { title: string; does?: string; role: string; when: string }[] = [
  {
    title: "Studied",
    role: "B.Tech in Information Technology, Visvesvaraya Technological University",
    when: "2021 to 2025",
  },
  {
    title: "Interned",
    does: "Built a redaction API for PDFs and images, and fine-tuned a language model.",
    role: "Graduate Engineer Trainee, Thomson Reuters",
    when: "February to August 2025",
  },
  {
    title: "Building",
    does: "AI services that protect personal data in tax documents and sort long PDFs into the forms inside them.",
    role: "Associate Software Engineer, Thomson Reuters",
    when: "September 2025 to now",
  },
];

// Work done for an employer. Figures are exactly as the resume states them.
export const experience = [
  {
    title: "Protecting personal data",
    text: "I designed an LLM pipeline that detects personal data so it can be redacted or swapped for realistic fake values. It correctly identifies names and addresses in 95%+ of tax documents, covers 14+ types of personal data, and processes 100–200-page PDFs in under a minute.",
  },
  {
    title: "Splitting multi-form PDFs",
    text: "One PDF can hold many different forms. I built a service that recognizes 30+ form types and returns the page range of each, at about 80% accuracy. It combines page classification with rules, then repairs sections that were split in the wrong place.",
  },
  {
    title: "Anonymizing documents",
    text: "I designed a tool that gives developers anonymized production documents on their own machines, so they no longer depend on a virtual machine or the DevOps team. I also built its React interface and FastAPI backend.",
  },
];

// Personal projects only. Add another object here and it gets its own panel.
// Fill in `url` and the panel shows a link.
export const projects: { title: string; text: string; made: string; steps?: string[]; url?: string }[] = [
  {
    title: "Browser agent",
    text: "It finishes multi-step tasks on the web by looking at the page, the way you would. If a step fails, it tries again or changes the plan.",
    made: "2025. Vision-language models and Playwright.",
    steps: ["Look", "Plan", "Act", "Check"],
    url: "",
  },
];

export const tools =
  "Python, SQL, JavaScript, React, FastAPI, PyTorch, LangChain, Hugging Face, PostgreSQL, Redis, PySpark, Docker, Kubernetes, Azure and AWS.";
