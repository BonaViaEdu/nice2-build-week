export type FeedbackStatus = "DONE" | "PARTIAL" | "NOT_DONE" | "CHANGED_DIRECTION";

export const demoDelegationResult = {
  mode: "PRE_GENERATED_DEMO",
  task: "Run the final Nice2 submission checklist.",
  status: "READY_FOR_REVIEW",
  summary: "The checklist has been organized into product coherence, privacy, responsive UI, deployment readiness and final judge-flow checks.",
  workerCalled: false,
  externalActionPerformed: false,
  identityWriteback: false,
  policy: "ALLOW_INTERNAL_L1",
};

export function buildDemoFeedbackPreview(status: FeedbackStatus) {
  return {
    status,
    possibleLearning: "Small continuity actions may preserve a creative life thread without requiring a full work session during a deadline.",
    whatChanged: "The plan separated human-only presence from delegable cognitive work.",
    remainsUncertain: "Whether this pattern reduces long-term fragmentation or only makes one deadline night feel manageable.",
    projectImplication: "Use bounded preparation to keep work moving without expanding execution authority.",
    identityModelImplication: "This may become a future experiment-result candidate only after repeated real evidence and human review.",
    nextExperiment: "Repeat the method for three high-pressure evenings and compare completion, stress and regret.",
    labels: ["PROVISIONAL", "REALITY_EXPERIMENT_RESULT_PREVIEW", "NOT_A_CONFIRMED_IDENTITY_FACT", "NO_AUTOMATIC_WRITEBACK"],
    canonicalWriteback: false,
  };
}

export const DEMO_DELEGATION_KEY = "nice2:public-demo-delegation";
export const DEMO_FEEDBACK_KEY = "nice2:public-demo-feedback";
