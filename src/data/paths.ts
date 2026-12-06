import { CareerPath } from '../types/assessment';

export const CAREER_PATHS: CareerPath[] = [
  {
    id: 'path-frontend',
    title: 'Frontend Engineer Path',
    companyInspired: 'Inspired by Stripe & Vercel UI Engineering',
    description:
      'Master modern JavaScript internals, React rendering lifecycle, semantic accessibility, and responsive architecture.',
    steps: [
      { trackId: 'javascript-mastery', label: 'JavaScript Mastery', minScore: 70 },
      { trackId: 'react-development', label: 'React Development', minScore: 70 },
      { trackId: 'frontend-engineering', label: 'Frontend Engineering Capstone', minScore: 75 },
    ],
    unlocks: {
      assessments: ['Frontend Engineering Capstone', '60m Full-Stack Mock Loop'],
      badgeId: 'frontend-hero',
      badgeTitle: 'Frontend Hero Badge',
      achievementTitle: 'UI Architecture Specialist',
      certificateTitle: 'Frontend Engineering Certification',
    },
  },
  {
    id: 'path-backend',
    title: 'Backend Engineer Path',
    companyInspired: 'Inspired by Amazon & Stripe Core Services',
    description:
      'Build resilient APIs, optimize relational and document databases, and design scalable distributed services.',
    steps: [
      { trackId: 'nodejs-development', label: 'Node.js Development', minScore: 70 },
      { trackId: 'database-engineering', label: 'Database Engineering', minScore: 70 },
      { trackId: 'backend-engineering', label: 'Backend Engineering Capstone', minScore: 75 },
    ],
    unlocks: {
      assessments: ['System Design Deep Dive', 'Backend Reliability Loop'],
      badgeId: 'backend-hero',
      badgeTitle: 'Backend Hero Badge',
      achievementTitle: 'Distributed Services Architect',
      certificateTitle: 'Backend Engineering Certification',
    },
  },
  {
    id: 'path-fullstack',
    title: 'Full Stack Engineer Path',
    companyInspired: 'Inspired by Linear & Shopify Product Teams',
    description:
      'Bridge interactive React interfaces with Node.js APIs, SQL persistence, and production system design.',
    steps: [
      { trackId: 'frontend-engineering', label: 'Frontend Engineering', minScore: 70 },
      { trackId: 'backend-engineering', label: 'Backend Engineering', minScore: 70 },
      { trackId: 'full-stack-development', label: 'Full Stack Development', minScore: 75 },
    ],
    unlocks: {
      assessments: ['90m Staff Engineering Gauntlet'],
      badgeId: 'first-perfect-score',
      badgeTitle: 'End-to-End Builder Recognition',
      achievementTitle: 'Full-Stack Production Lead',
      certificateTitle: 'Full Stack Certification',
    },
  },
  {
    id: 'path-react',
    title: 'React Specialist Path',
    companyInspired: 'Inspired by Meta & Figma Web Platform',
    description:
      'Deepen expertise in hooks, concurrent transitions, JavaScript event loops, and core frontend fundamentals.',
    steps: [
      { trackId: 'javascript-mastery', label: 'JavaScript Mastery', minScore: 70 },
      { trackId: 'react-development', label: 'React Development', minScore: 75 },
    ],
    unlocks: {
      assessments: ['Advanced React & Concurrency Drills'],
      badgeId: 'react-expert',
      badgeTitle: 'React Expert Badge',
      achievementTitle: 'Component Architecture Fellow',
      certificateTitle: 'React Certification',
    },
  },
  {
    id: 'path-ai',
    title: 'AI Engineer Path',
    companyInspired: 'Inspired by Anthropic & Google AI Studio',
    description:
      'Evaluate transformer attention, RAG pipelines, Python performance, and machine learning evaluation metrics.',
    steps: [
      { trackId: 'ai-engineering', label: 'AI Engineering', minScore: 70 },
      { trackId: 'machine-learning', label: 'Machine Learning', minScore: 75 },
    ],
    unlocks: {
      assessments: ['Applied LLM & Agent Security Benchmark'],
      badgeId: 'ai-explorer',
      badgeTitle: 'AI Explorer Badge',
      achievementTitle: 'Applied AI Systems Builder',
      certificateTitle: 'AI Engineering Path Credential',
    },
  },
  {
    id: 'path-data',
    title: 'Data Analyst Path',
    companyInspired: 'Inspired by Snowflake & Databricks Analytics',
    description:
      'Sharpen SQL window functions, indexing, MongoDB aggregations, and core algorithmic problem solving.',
    steps: [
      { trackId: 'database-engineering', label: 'Database Engineering', minScore: 70 },
      { trackId: 'data-structures', label: 'Data Structures', minScore: 70 },
    ],
    unlocks: {
      assessments: ['SQL Query Optimization Challenge'],
      badgeId: 'sql-specialist',
      badgeTitle: 'Database Assessment Champion',
      achievementTitle: 'Data Systems Specialist',
      certificateTitle: 'Database Certification',
    },
  },
  {
    id: 'path-cloud',
    title: 'Cloud Engineer Path',
    companyInspired: 'Inspired by Google Cloud & Cloudflare Infrastructure',
    description:
      'Master Kubernetes probes, container hardening, IAM least privilege, OWASP security, and resilient architectures.',
    steps: [
      { trackId: 'cloud-computing', label: 'Cloud Computing', minScore: 70 },
      { trackId: 'cyber-security', label: 'Cyber Security', minScore: 70 },
      { trackId: 'system-design', label: 'System Design', minScore: 75 },
    ],
    unlocks: {
      assessments: ['Cloud Reliability & Security Loop'],
      badgeId: 'cloud-engineer',
      badgeTitle: 'Cloud Engineer Badge',
      achievementTitle: 'Cloud Infrastructure Architect',
      certificateTitle: 'Cloud Certification',
    },
  },
];
