export type Dashboard = {
  sources: number;
  change_sets: number;
  pending_changes: number;
  approved_changes: number;
  confirmed_records: number;
  active_confirmed_records: number;
  conflicts: number;
  high_sensitivity_pending: number;
  default_approval_token: boolean;
  local_backup_archives: number;
  cloud_backup_configured: boolean;
  cloud_backup_available: boolean;
  cloud_backup_archives: number;
  latest_restore_passed: boolean;
};

export type Evidence = {
  id: string;
  segment_id: string;
  quote: string;
  start_char: number;
  end_char: number;
  occurrence_index: number;
  offset_unit: string;
  locator: string | null;
  source_id: string | null;
  note: string | null;
};

export type Change = {
  id: string;
  target_record_id: string | null;
  change_type: string;
  subject: string;
  before_json: Record<string, unknown> | null;
  after_json: Record<string, unknown>;
  evidence: Evidence[];
  impact_json: string[];
  confidence: string;
  sensitivity: string;
  model_scope: string;
  assertion_kind: string;
  status: string;
  review_note: string | null;
};

export type ChangeSet = {
  id: string;
  title: string;
  source_title: string;
  processor: string;
  processor_version: string;
  created_at: string;
  status: string;
  test_only: boolean;
  changes: Change[];
};

export type RecordItem = {
  id: string;
  record_type: string;
  subject: string;
  current_data: Record<string, unknown>;
  current_version: number;
  version_count: number;
  sensitivity: string;
  model_scope: string;
  active: boolean;
  updated_at: string;
};

export type SourceItem = {
  id: string;
  title: string;
  source_type: string;
  fidelity: string;
  imported_at: string;
  sha256: string;
  derived_from_source_id: string | null;
  payload_status: string;
  keep_audio_permanently: boolean;
  segments: Array<{ id: string; ordinal: number; text: string; locator: string }>;
};

export type AuditItem = {
  id: string;
  event_type: string;
  actor: string;
  entity_type: string;
  entity_id: string;
  event_hash: string;
  created_at: string;
  payload: Record<string, unknown>;
};

export type SessionPackageSummary = {
  id: string;
  session_id: string;
  package_name: string;
  package_version: string;
  package_status: string;
  import_status: string;
  package_hash: string;
  raw_source_id: string;
  corrected_source_id: string | null;
  instruction_source_id: string | null;
  validation_warnings: string[];
  supplemental_candidate_count: number;
  candidate_status_counts: Record<string, number>;
  review_state: string;
  created_at: string;
  imported_at: string;
};

export type SessionInsights = {
  available: boolean;
  package?: SessionPackageSummary;
  labels?: string[];
  active_confirmed_records?: number;
  preview_count?: number;
  reconciliation_counts?: Record<string, number>;
  reviewable_candidates?: number;
  p0_blockers?: VerificationQuestion[];
  coverage_counts?: Record<string, number>;
  corrected_transcript_status?: string;
  original_package_status?: string;
  dossier_status?: string;
  baseline_snapshot?: {
    id: string;
    version: string;
    status: string;
    content_hash: string;
    reader_view_available?: boolean;
    reader_view_path?: string;
    reader_view_url?: string;
  } | null;
};

export type SessionArtifact = {
  id: string;
  artifact_type: string;
  title: string;
  version: string;
  status: string;
  authority_class: string;
  content_hash: string;
  normalized: Record<string, unknown>;
  content: string | null;
  created_at: string;
};

export type SessionCoverage = {
  domain_key: string;
  domain_label: string;
  status: string;
  evidence_quality: string | null;
  has_specific_case: boolean;
  current_support: string | null;
  main_gap: string | null;
  next_question: string | null;
};

export type VerificationQuestion = {
  question_key: string;
  title: string;
  domain: string | null;
  question_type: string | null;
  priority: string;
  status: string;
  uncertainty_reason: string | null;
  verification_method: string | null;
  closure_condition: string | null;
};

export type CandidatePreview = {
  preview_key: string;
  title: string;
  record_type: string;
  proposed_content: string;
  evidence_basis: string;
  model_scope: string;
  temporal_scope: string;
  sensitivity: string;
  confidence: string;
  evidence_validation_status: string;
  reconciliation_status: string;
  target_record_id: string | null;
  generated_change_id: string | null;
  skip_reason: string | null;
};

export type View = "home" | "review" | "records" | "sources" | "governance";
export type UiTheme = "legacy" | "residence";
