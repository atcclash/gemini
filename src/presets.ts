import { PresetPreset } from "./types";

export const DECISION_PRESETS: PresetPreset[] = [
  {
    id: "career-pivot",
    title: "Career Strategy",
    dilemma: "Should I accept a secure, high-paying corporate role with structured hours, or launch my own boutique freelance consulting practice with high risk?",
    optionA: "Accept High-Paying Secure Corporate Role",
    optionB: "Launch Independent Boutique Freelance Practice",
    userPriorities: "I need to balance immediate financial safety for my family with my nagging desire for professional autonomy and long-term upside.",
    iconName: "Briefcase"
  },
  {
    id: "relocation",
    title: "Relocation Tradeoff",
    dilemma: "Should I relocate to Amsterdam for a vibrant cultural scene and international career exposure, or stay in my hometown near lifelong friends and family support?",
    optionA: "Relocate to Amsterdam for Career & Life Novelty",
    optionB: "Stay Local to Remain Connected to Family & Community",
    userPriorities: "I want life expansion and career growth, but I am terrified of loneliness and losing my emotional support network as my parents age.",
    iconName: "MapPin"
  },
  {
    id: "tech-architecture",
    title: "Stack Selection",
    dilemma: "Should we build our new product as a client-side Single-Page App (SPA) for rapid iteration, or commit to a full-stack Server-Side Rendered (SSR) setup?",
    optionA: "Client-Side Single-Page App (SPA) with React & Vite",
    optionB: "Full-Stack Server-Side Rendered (SSR) with Next.js",
    userPriorities: "Our team has high familiarity with simple frontends, but SEO, quick first-contentful-paint, and robust API keys privacy are crucial for launch.",
    iconName: "Cpu"
  },
  {
    id: "capital-allocation",
    title: "Capital Strategy",
    dilemma: "Should I use our accumulated savings to buy a residential property with a heavy 30-year mortgage, or invest passive index funds while renting a home?",
    optionA: "Purchase Residential Property (Leveraged Mortgaged Home)",
    optionB: "Rent House & Aggressively Invest Capital into Index Equity Funds",
    userPriorities: "I am looking for psychological peace-of-mind and neighborhood stability, but do not want to be illiquid or financially trapped if interests fluctuate.",
    iconName: "TrendingUp"
  }
];
