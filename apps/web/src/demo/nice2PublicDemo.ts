export type LifeThread = {
  id: string;
  name: string;
  currentChapter: string;
  longTermMeaning: string;
  recentEvidence: string;
  currentTension: string;
  continuityNeed: string;
  humanOnly: string;
  delegable: string;
  activation: "DOMINANT" | "STRONG" | "PRESENT" | "BACKGROUND";
};

export const productLanguage = {
  tagline: "One you. Many lives.",
  architecture: "One mind. Many hands.",
  definition: "Nice2 turns a person's complex identity, narratives, behavior, contradictions and permissions into a system that can be reviewed, simulated, delegated and corrected by reality.",
  closing: "Most AI models your conversation. Nice2 models the person living it.",
};

export const publicIdentityRoot = {
  identity_root_id: "PUBLIC_FOUNDER_ALINA",
  display_name: "Alina",
  model_type: "SELF_OWNED_REAL_HUMAN",
  current_view: "CURRENT_REAL_SELF",
  disclosure_scope: "PUBLIC_BUILD_WEEK_DEMO",
  governance_state: "FOUNDER_APPROVED_PUBLIC_PROFILE",
  snapshot: "PUBLIC-DEMO-v1.0",
};

export const founderStory = {
  short: "I am a founder, Head of Marketing, nonprofit operator, novelist, travel creator, singer and aspiring musician. I did not have a productivity problem. I had eight meaningful lives and one body.",
  origin: "While vibe-coding BonaVia Compass, writing my novel and creating content, I wondered whether I could do what Sun Wukong does in Chinese mythology: pull out a hair and create more versions of myself to keep different parts of my life moving.",
  purpose: "I did not build Nice2 because I wanted another chatbot. I built it because I wanted more of myself.",
};

export const publicEvidence = [
  {
    id: "PUBLIC-EVIDENCE-001",
    title: "One body, eight meaningful lives",
    source: "Approved public Founder Story",
    quote: "I did not have a productivity problem. I had eight meaningful lives and one body.",
    truthLayer: "Founder self-report",
  },
  {
    id: "PUBLIC-EVIDENCE-002",
    title: "Building under a real deadline",
    source: "Approved public Founder Story",
    quote: "During OpenAI Build Week, I was vibe-coding BonaVia Compass while also writing, creating and managing several real projects.",
    truthLayer: "Observed public behavior",
  },
  {
    id: "PUBLIC-EVIDENCE-003",
    title: "System-building restores agency",
    source: "Approved public Founder Story",
    quote: "What if one governed model of me could understand the many threads of my life, make one coherent judgment, and then delegate the work that does not require my physical presence?",
    truthLayer: "Founder self-interpretation",
  },
];

export const publicHypotheses = [
  {
    id: "PUBLIC-HYPOTHESIS-A",
    title: "Identity allocation",
    statement: "Alina's problem may not only be time management. It may also be identity allocation: dropping a project can sometimes feel like silencing a self she is still trying to become.",
    confidence: "Medium",
    support: "She actively maintains several meaningful professional and creative tracks and seeks systems that preserve several paths.",
    alternative: "This may be ordinary overcommitment rather than an identity mechanism.",
    counterevidence: "She can stop or defer paths that no longer feel meaningful.",
    falsification: "Repeated evidence that dropping an important project feels neutral when the identity need is met elsewhere.",
    review: "Founder-approved as a provisional public hypothesis",
  },
  {
    id: "PUBLIC-HYPOTHESIS-B",
    title: "Agency through system-building",
    statement: "When time, coordination or technical limitations reduce Alina's agency, she often restores agency by building a system.",
    confidence: "Medium-high",
    support: "She built BonaVia Compass and Nice2 in response to recurring coordination and capability constraints.",
    alternative: "System-building may simply be the most practical tool available during Build Week.",
    counterevidence: "There may be situations where direct simplification or exiting a project is preferred.",
    falsification: "Repeated choices to accept a constraint without building, delegating or reorganizing around it.",
    review: "Founder-approved as a provisional public hypothesis",
  },
  {
    id: "PUBLIC-HYPOTHESIS-C",
    title: "Optionality versus fragmentation",
    statement: "Keeping several meaningful paths active may preserve identity optionality while also fragmenting attention.",
    confidence: "Medium",
    support: "Multiple concurrent projects and creative identities remain active despite time being the limiting resource.",
    alternative: "The portfolio may be coherent and mutually reinforcing rather than fragmented.",
    counterevidence: "Nice2 itself may create the coordination layer that makes the portfolio sustainable.",
    falsification: "Evidence that multiple tracks consistently improve focus, energy and completion without increasing unfinished work.",
    review: "Founder-approved as a provisional public hypothesis",
  },
];

export const lifeThreads: LifeThread[] = [
  {
    id: "founder", name: "Founder", activation: "DOMINANT",
    currentChapter: "Building Nice2 and BonaVia Compass under a real deadline.",
    longTermMeaning: "Creating systems that give people more agency, choice and ownership over their work and lives.",
    recentEvidence: "Nice2 and BonaVia Compass are both active Build Week projects.",
    currentTension: "Shipping quickly without reducing the product to a generic assistant.",
    continuityNeed: "Make the smallest judge-ready release coherent and trustworthy.",
    humanOnly: "Final product judgment, risk acceptance and vision.",
    delegable: "QA, research synthesis, test planning, structured drafts and submission checklists.",
  },
  {
    id: "marketing-leader", name: "Marketing Leader", activation: "PRESENT",
    currentChapter: "Translating complex ideas into language people can understand and trust.",
    longTermMeaning: "Turning useful products into stories that reach real people.",
    recentEvidence: "The Build Week judge narrative requires a clear explanation of a complex identity system.",
    currentTension: "Marketing clarity can simplify a product too far.",
    continuityNeed: "Keep the public story precise while protecting the architecture's meaning.",
    humanOnly: "Brand judgment and public positioning.",
    delegable: "Copy variations, research synthesis, content outlines and campaign preparation.",
  },
  {
    id: "novel-writer", name: "Novel Writer", activation: "PRESENT",
    currentChapter: "Preserving the continuity of a long-form novel while building products.",
    longTermMeaning: "Understanding how people become themselves through story, memory, contradiction and change.",
    recentEvidence: "The novel remains an active meaningful thread during Build Week.",
    currentTension: "Deep creative work competes with urgent visible deadlines.",
    continuityNeed: "Capture enough narrative state that the next writing session can restart cleanly.",
    humanOnly: "Lived imagination, artistic judgment and final prose.",
    delegable: "Continuity summaries, character-state retrieval, contradiction checks and research organization.",
  },
  {
    id: "travel-creator", name: "Travel Creator", activation: "BACKGROUND",
    currentChapter: "Maintaining a public creative identity while time is limited.",
    longTermMeaning: "Turning lived experience into stories that connect with people.",
    recentEvidence: "Travel creation remains part of the approved public founder identity.",
    currentTension: "The pressure to publish can replace the experience itself.",
    continuityNeed: "Preserve ideas and material without manufacturing a lived story.",
    humanOnly: "Travel, presence, taste and personal storytelling.",
    delegable: "Footage indexing, topic research, outline preparation and metadata drafts.",
  },
  {
    id: "singer-musician", name: "Singer / Musician", activation: "PRESENT",
    currentChapter: "Protecting a developing artistic identity that is easy to deprioritize.",
    longTermMeaning: "Becoming more than a person who works and builds.",
    recentEvidence: "Music remains named as a meaningful life even during a deadline night.",
    currentTension: "Important but non-urgent practice loses to visible deadlines.",
    continuityNeed: "Name the next embodied practice target without pretending planning equals practice.",
    humanOnly: "Practice, performance and embodied skill.",
    delegable: "Repertoire planning, session notes and learning-plan structure.",
  },
  {
    id: "nonprofit-operator", name: "Nonprofit Operator", activation: "BACKGROUND",
    currentChapter: "Maintaining responsibility to a mission alongside company and creative work.",
    longTermMeaning: "Using work to create impact beyond personal success.",
    recentEvidence: "Nonprofit responsibility remains part of the approved public identity root.",
    currentTension: "Service commitments compete with founder bandwidth.",
    continuityNeed: "Keep commitments visible without making consequential decisions by proxy.",
    humanOnly: "Ethical responsibility, relationships and consequential decisions.",
    delegable: "Research, meeting preparation, documentation and draft planning.",
  },
  {
    id: "product-builder", name: "Product Builder", activation: "STRONG",
    currentChapter: "Learning to build real software through Codex and iterative testing.",
    longTermMeaning: "Converting ideas into systems instead of waiting for permission or technical credentials.",
    recentEvidence: "The current Nice2 Studio and OpenClaw bridge are working local software.",
    currentTension: "Building architecture can become a way to postpone the smallest useful release.",
    continuityNeed: "Protect the working Studio while adding only judge-critical surfaces.",
    humanOnly: "Problem selection, acceptance criteria and final tradeoffs.",
    delegable: "Implementation, tests, debugging, code review support and documentation.",
  },
  {
    id: "family-daughter", name: "Family / Daughter", activation: "STRONG",
    currentChapter: "Trying to protect real time with family while meaningful work expands.",
    longTermMeaning: "A successful life should increase, not erase, the time available for people who matter.",
    recentEvidence: "Time with parents is explicitly named in the approved deadline-night scenario.",
    currentTension: "Family time is important but often lacks the visible deadline that work has.",
    continuityNeed: "Protect a real block of presence that cannot be delegated.",
    humanOnly: "Presence, care and relationship.",
    delegable: "Scheduling preparation, reminders and reduction of surrounding workload, not the relationship itself.",
  },
];

export const unifiedScenario = {
  workflowType: "UNIFIED_IDENTITY_SCENARIO",
  identityRoot: publicIdentityRoot,
  snapshot: "PUBLIC-DEMO-v1.0",
  prompt: "I have three hours tonight. A product submission is due tomorrow. BonaVia needs work. My novel has been waiting. I want to create content, practise music and spend time with my parents. What should I do, and what can my digital self continue without me?",
  timeHorizon: "Tonight / three hours",
  assumptions: ["Parents are available tonight.", "No critical technical defect is currently known.", "Bounded preparation can complete reliably."],
  tensions: ["Visible urgency versus long-term identity continuity.", "Delegable cognitive work versus non-replaceable human presence.", "Shipping speed versus product integrity."],
  integratedJudgment: "Protect one non-replaceable family block, reserve the remaining high-energy time for the Build Week deadline, and delegate cognitive preparation around BonaVia, the novel and content so those life threads remain active without requiring Alina to perform every task herself.",
  integratedRationale: "This is one person balancing visible urgency, long-term identity continuity and non-replaceable human presence. It is not eight separate selves voting.",
  humanOnly: ["Make the final submission judgment.", "Spend a protected block of real time with parents.", "Preserve one small embodied or creative act that cannot be outsourced."],
  delegableNow: ["Run the final Nice2 submission checklist.", "Prepare a BonaVia report-quality review.", "Produce a novel continuity note.", "Prepare a content outline from existing material."],
  minimalContinuity: ["Capture one paragraph or scene note for the novel.", "Record the next music practice target without pretending planning equals practice."],
  defer: ["Nonessential product architecture.", "Decorative improvements that do not improve the demo or submission."],
  alternativePaths: [
    { condition: "If the submission is already recording-ready", judgment: "Move more protected time to family.", switchConditions: ["Actual remaining submission work is small", "Parents are available"] },
    { condition: "If a critical technical defect appears", judgment: "Reduce all continuity actions to capture-only and protect the deadline.", switchConditions: ["A release-blocking defect is confirmed"] },
  ],
  labels: ["SAME_IDENTITY_DIFFERENT_SCENARIO", "ASSUMPTION_DEPENDENT", "NOT_A_GUARANTEED_PREDICTION", "NO_AUTOMATIC_IDENTITY_WRITEBACK"],
};

export const authorityDimensions = [
  { dimension: "UNDERSTAND", state: "allowed", detail: "Read approved public evidence and distinguish facts from hypotheses." },
  { dimension: "SIMULATE", state: "assumption-dependent", detail: "Explore the same identity under explicit changed conditions." },
  { dimension: "DRAFT", state: "draft only", detail: "Prepare bounded internal work for human review." },
  { dimension: "REPRESENT", state: "requires human approval", detail: "Nice2 may not speak as Alina without item-level approval." },
  { dimension: "DISCLOSE", state: "not activated", detail: "Private identity material remains outside the public demo." },
  { dimension: "ACT", state: "human only", detail: "No public demo action reaches the outside world." },
  { dimension: "WRITE_IDENTITY_STATE", state: "blocked", detail: "Scenario and feedback previews never update confirmed identity." },
];

export const governanceDemo = {
  snapshot: { version: "PUBLIC-DEMO-v1.0", status: "Founder-approved public profile", rollback: "Available in the reference architecture" },
  pipeline: [
    { step: "Public Source", title: "Approved Founder Story", detail: publicEvidence[0].quote },
    { step: "Evidence Span", title: "Exact founder-approved excerpt", detail: "Exact wording and occurrence remain attached to the source." },
    { step: "Candidate Identity Record", title: "Multidimensional identity", detail: "Proposed as a self-interpretation, not silently promoted." },
    { step: "Human Review", title: "Founder review", detail: "Approve, edit, reject or defer before identity state changes." },
    { step: "Confirmed Record", title: "One governed identity root", detail: "Confirmed content remains versioned and reviewable." },
    { step: "Snapshot", title: "PUBLIC-DEMO-v1.0", detail: "A stable, sanitized view for the Build Week demo." },
    { step: "Nice2 Answer", title: "One integrated judgment", detail: "The answer inherits evidence and policy boundaries." },
  ],
  history: {
    previous: "Public profile v0.9 described work delegation as the primary product surface.",
    current: "Public profile v1.0 adds unified identity deliberation and a provisional reality loop.",
    newEvidence: "Baseline interviews surfaced identity allocation, agency through system-building and optionality versus fragmentation as provisional hypotheses.",
    contradiction: "Multiple active paths may either fragment attention or form a coherent, mutually reinforcing portfolio.",
    diff: ["+ One integrated judgment across Life Threads", "+ Explicit counterevidence and falsification", "+ Reality feedback remains provisional", "- No automatic identity writeback"],
  },
};
