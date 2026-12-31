export type UserRole =
  | "super_admin"
  | "org_admin"
  | "lecturer"
  | "hr_recruiter"
  | "student";

export type VivaMode = "mock" | "verified";
export type SessionStatus = "uploaded" | "in_progress" | "completed" | "reviewed";
export type DiagnosisLabel =
  | "genuine_mastery"
  | "cognitive_misconception"
  | "surface_ai_copy";
export type TransactionStatus = "pending" | "paid" | "rejected";
export type PlanSegment = "b2c_student" | "b2b_edu" | "b2b_hr";

export interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  student_code?: string | null;
  organization_id?: number | null;
  organization_name?: string | null;
  organization_plan?: string | null;
  org_verified_quota_total: number;
  org_verified_quota_used: number;
  credits_vnd: number;
  mock_quota_remaining: number;
  verified_quota_remaining: number;
  is_pro: boolean;
  is_active: boolean;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: UserProfile;
}

export interface RubricCriterion {
  criterion: string;
  weight: number;
}

export interface RubricScore {
  criterion: string;
  weight: number;
  score: number;
  evidence: string;
}

export interface AssignmentItem {
  id: number;
  title: string;
  course_code: string;
  description: string;
  assignment_type: string;
  rubric: RubricCriterion[];
  max_questions: number;
  time_limit_minutes: number;
  allow_mock: boolean;
  is_group: boolean;
  access_code: string;
  organization_id?: number | null;
  created_by_id: number;
  is_active: boolean;
  total_sessions: number;
  avg_score: number;
  flagged_count: number;
  created_at?: string | null;
}

export interface ClaimItem {
  chunk_id: string;
  page_num: number;
  claim: string;
  quote: string;
  has_metrics?: boolean;
}

export interface AntiCheatFlag {
  type: string;
  detail: string;
  severity: "low" | "medium" | "high" | string;
}

export interface ProctoringMetadata {
  adapter?: string;
  consent_version?: string;
  camera_available?: boolean;
  liveness_signal?: boolean;
  device_info?: string;
  verified_at?: string;
  face_tracking_enabled?: boolean;
  face_recognition_enabled?: boolean;
}

export interface VivaTurnItem {
  id: number;
  turn_index: number;
  question_type: string;
  question_text: string;
  citation_page: number;
  citation_quote: string;
  student_answer?: string | null;
  response_latency_ms: number;
  rephrase_used: boolean;
  turn_score?: number | null;
  diagnosis_tag?: DiagnosisLabel | string | null;
  misconception_concept?: string | null;
  socratic_counterexample?: string | null;
  ai_feedback?: string | null;
  audio_duration_sec: number;
}

export interface MisconceptionItem {
  concept: string;
  severity: "low" | "medium" | "high" | string;
  note: string;
  turn_index?: number;
  citation_page?: number;
}

export interface VivaSessionDetail {
  id: number;
  assignment_id: number;
  assignment_title: string;
  course_code: string;
  max_questions: number;
  time_limit_minutes: number;
  student_id: number;
  student_name: string;
  student_code?: string | null;
  mode: VivaMode;
  status: SessionStatus;
  document_filename?: string | null;
  claims: ClaimItem[];
  group_role_description?: string | null;
  consent_signed: boolean;
  ekyc_verified: boolean;
  ekyc_score: number;
  proctoring_metadata?: ProctoringMetadata;
  anti_cheat_risk_score: number;
  anti_cheat_flags: AntiCheatFlag[];
  ai_provider_used: string;
  overall_score?: number | null;
  rubric_scores: RubricScore[];
  diagnosis_label?: DiagnosisLabel | null;
  misconceptions: MisconceptionItem[];
  summary_text: string;
  proof_card_code?: string | null;
  lecturer_approved: boolean;
  lecturer_final_score?: number | null;
  lecturer_comment?: string | null;
  created_at?: string | null;
  completed_at?: string | null;
  turns: VivaTurnItem[];
}

export interface PublicProofCard {
  proof_card_code: string;
  assignment_title: string;
  course_code: string;
  organization_name: string;
  student_name: string;
  student_code?: string | null;
  mode: VivaMode;
  status: SessionStatus;
  turns_count: number;
  overall_score?: number | null;
  rubric_scores: RubricScore[];
  diagnosis_label?: DiagnosisLabel | null;
  summary_text: string;
  integrity_level: "high" | "medium" | "flagged";
  ekyc_verified: boolean;
  lecturer_approved: boolean;
  lecturer_final_score?: number | null;
  lecturer_comment?: string | null;
  completed_at?: string | null;
}

export interface HeatmapConcept {
  concept: string;
  count: number;
  severity: "low" | "medium" | "high" | string;
  sample_note: string;
}

export interface LecturerSessionSummary {
  id: number;
  student_name: string;
  student_email: string;
  student_code?: string | null;
  mode: VivaMode;
  status: SessionStatus;
  document_filename?: string | null;
  overall_score?: number | null;
  lecturer_final_score?: number | null;
  lecturer_approved: boolean;
  diagnosis_label?: DiagnosisLabel | null;
  anti_cheat_risk_score: number;
  anti_cheat_flags: AntiCheatFlag[];
  proof_card_code?: string | null;
  summary_text: string;
  completed_at?: string | null;
}

export interface AssignmentAnalytics {
  assignment: AssignmentItem;
  diagnosis_breakdown: Record<DiagnosisLabel, number>;
  misconception_heatmap: HeatmapConcept[];
  sessions: LecturerSessionSummary[];
}

export interface PricingPlanItem {
  id: number;
  code: string;
  name: string;
  segment: PlanSegment | string;
  price_vnd: number;
  billing_cycle: string;
  verified_quota_grant: number;
  mock_quota_grant: number;
  features: string[];
}

export interface CheckoutResponse {
  transaction_id: number;
  transfer_code: string;
  amount_vnd: number;
  status: TransactionStatus;
  plan_name: string;
  bank_id: string;
  account_no: string;
  account_name: string;
  vietqr_url: string;
}

export interface TransactionItem {
  id: number;
  plan_name: string;
  amount_vnd: number;
  payment_method: string;
  transfer_code: string;
  status: TransactionStatus;
  note?: string | null;
  created_at?: string | null;
  paid_at?: string | null;
  bank_id?: string;
  account_no?: string;
  account_name?: string;
  vietqr_url?: string;
  user_name?: string;
  user_email?: string;
  organization_name?: string;
}

export interface AdminOverview {
  active_ai_provider: string;
  revenue: {
    total_paid_vnd: number;
    pending_vnd: number;
    mrr_vnd: number;
    arr_projected_vnd: number;
    ai_api_cost_vnd: number;
    gross_margin_pct: number;
  };
  usage: {
    total_organizations: number;
    active_organizations: number;
    total_users: number;
    pro_users: number;
    total_viva_sessions: number;
    pending_transactions_count: number;
  };
  ai_health: {
    total_api_calls: number;
    avg_latency_ms: number;
    citation_faithfulness_pct: number;
    anti_cheat_flag_rate_pct: number;
  };
}

export interface AdminOrganization {
  id: number;
  name: string;
  slug: string;
  org_type: string;
  plan_name: string;
  verified_quota_total: number;
  verified_quota_used: number;
  monthly_fee_vnd: number;
  lti_client_id?: string | null;
  is_active: boolean;
  user_count: number;
}

export interface AdminUserItem {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  student_code?: string | null;
  organization_name: string;
  mock_quota_remaining: number;
  verified_quota_remaining: number;
  is_pro: boolean;
  is_active: boolean;
  created_at?: string | null;
}

export interface AIUsageLogItem {
  id: number;
  provider: string;
  operation: string;
  session_id?: number | null;
  input_tokens: number;
  output_tokens: number;
  latency_ms: number;
  estimated_cost_vnd: number;
  citation_valid: boolean;
  success: boolean;
  error_message?: string | null;
  created_at?: string | null;
}

export interface AuditLogItem {
  id: number;
  actor_id?: number | null;
  action: string;
  target_type: string;
  target_id?: string | null;
  details: string;
  created_at?: string | null;
}
