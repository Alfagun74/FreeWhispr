import type { SarvamMode } from "../utils/sarvam.js";
import type { ModelDefinition } from "../models/ModelRegistry";
import type { ReasoningConfig } from "../services/BaseReasoningService";
import type { PermissionGuideState, PermissionGuideAction } from "./permissionGuide";
import type { TinfoilCatalogModel } from "../models/tinfoilModels";
import type { DictationTone, ToneAppCategory } from "../config/toneStyle";
import type { EffectivePolicySnapshot } from "./policy";

import type { EnterpriseAudioSetupContext, EnterpriseAudioTestLink } from "./enterpriseAudio";
import type { TechnicalErrorDetailsData } from "../components/ui/useToast";
import type { ProviderSettingsTarget } from "../utils/describeProviderError";

import type { SettingsTarget } from "./agentInteractions";
import type {
  ManagedEnterpriseConfig,
  ManagedEnterpriseRequestContext,
} from "./enterpriseIdentity";
import type {
  CalendarAvailabilityRequest,
  CalendarAvailabilityResult,
  CalendarEvent,
  LinkableCalendarEvent,
  MicrosoftCalendarAccount,
} from "./calendar";
import type {
  ConnectorActionRecord,
  ConnectorCancelConnectResult,
  ConnectorCancelReason,
  ConnectorCommitResult,
  ConnectorConnectProgress,
  ConnectorConnectResult,
  ConnectorDirectResult,
  ConnectorDisconnectResult,
  ConnectorEdits,
  ConnectorPrepareResult,
  ConnectorQueryResult,
  ConnectorStatus,
  ContactMatch,
  NoteAttendee,
  NoteAttendeesRequest,
} from "./connectors";
import type {
  CloudSkillEntry,
  CloudSkillMeta,
  SkillCloudExport,
  SkillCommitResult,
  SkillCreateInput,
  SkillDetail,
  SkillForModel,
  SkillInvalidRequest,
  SkillProposal,
  SkillProposalCheck,
  SkillRef,
  SkillSaveResult,
  SkillSummary,
  SkillSyncRow,
  SkillSyncUnavailable,
  SkillUpdate,
  SkillUploadItem,
  SkillUploadPreview,
  SkillWriteError,
} from "./skills";
import type {
  CloudSharedEntry,
  SharedDictionaryHideRecord,
  SharedDictionaryMeta,
  SharedDictionarySnapshot,
} from "./sharedDictionary";
import type { ScopedSharedHintWords, SharedHintWords } from "../utils/sharedDictionaryHints";
import type { ChineseScriptTarget } from "../utils/chineseScript";

export type { SharedDictionarySnapshot } from "./sharedDictionary";

export type LocalTranscriptionProvider = "whisper" | "nvidia" | "cohere";

export interface MainWindowInputRegion {
  viewportWidth: number;
  viewportHeight: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ChineseScriptPreference = "simplified" | "traditional" | "as-transcribed";

export type InferenceMode = "freewhispr" | "providers" | "local" | "self-hosted" | "enterprise";

/** Each LLM scope's resolved mode and model, from which the main process decides the shared llama-server. */
export interface LocalServerPrefs {
  useCleanupModel: boolean;
  cleanupMode: InferenceMode;
  cleanupModel: string;
  useDictationAgent: boolean;
  dictationAgentMode: InferenceMode;
  dictationAgentModel: string;
  noteFormattingMode: InferenceMode;
  noteFormattingModel: string;
  chatAgentMode: InferenceMode;
  chatAgentModel: string;
  useDictationTranslation: boolean;
  translationMode: InferenceMode;
  translationModel: string;
}

export type SelfHostedType = "openai-compatible" | "lan";

export type TranscriptionStatus = "completed" | "failed" | "pending" | "discarded";

export interface PolicyFailureMetadata {
  error?: string;
  code?: string;
  status?: number;
  minAppVersion?: string;
  details?: unknown;
  messageKey?: string;
  messageParams?: Record<string, unknown>;
}

export interface NoteRecordingProviderModel {
  id: string;
  name: string;
  default?: boolean;
}

export interface NoteRecordingProvider {
  id: string;
  name: string;
  models: NoteRecordingProviderModel[];
}

// Session options every dictation streaming channel takes — the shared
// dictation-realtime-* set and the per-provider ones. `provider` is
// what fetchRealtimeToken's allowlist keys on — the renderer must always send
// it (built by dictationStreamingRouting.buildStreamingSessionOptions); the
// main process defaults a missing value to "openai-realtime" for pre-1.8.4
// renderers (#1624).
export interface DictationRealtimeSessionOptions {
  pipelineOptions?: {
    agentName?: string;
    customDictionary?: string[];
    sharedDictionary?: string[];
    customPrompt?: string;
    tone?: DictationTone;
    appCategory?: ToneAppCategory;
    language?: string;
    locale?: string;
    cleanupScript?: ChineseScriptTarget;
  };
  provider: string;
  baseUrl?: string;
  model?: string;
  mode?: "byok" | "freewhispr";
  transcriptionMode?: string;
  language?: string;
  sampleRate?: number;
  sarvamMode?: SarvamMode;
  sarvamCaptureId?: string;
  keyterms?: string[];
  environment?: string;
  tenant?: string;
  preview?: boolean;
}

export interface DictationLanguageMetadata {
  language: string | null;
  languageConfidence: number | null;
  // Sum of detector scores for Orukeet's 25 languages, not a calibrated probability.
  languageSupportedScore?: number;
  languageAudioSeconds?: number;
}

export type NoteRecordingConfigFailure = { success: false } & PolicyFailureMetadata;

export type NoteRecordingConfigResult =
  { success: true; providers: NoteRecordingProvider[] } | NoteRecordingConfigFailure;

export type TranscriptionErrorCode =
  | "TIMEOUT"
  | "NETWORK"
  | "SERVER_ERROR"
  | "OFFLINE"
  | "AUTH_EXPIRED"
  | "AUTH_REQUIRED"
  | "LIMIT_REACHED"
  | "PROVIDER_RATE_LIMITED"
  | "OPENROUTER_OUT_OF_CREDITS"
  | "API_KEY_MISSING"
  | "INVALID_KEY"
  | "MODEL_NOT_AVAILABLE"
  | "CUSTOM_ENDPOINT_INVALID"
  | "PROVIDER_AUTH_FAILED"
  | "PROVIDER_ACCESS_DENIED"
  | "PROVIDER_QUOTA_EXHAUSTED"
  | "PROVIDER_MODEL_NOT_FOUND"
  | "PROVIDER_PAYLOAD_TOO_LARGE"
  | "PROVIDER_BAD_REQUEST"
  | "PROVIDER_UNAVAILABLE"
  | "PROVIDER_TIMEOUT"
  | "PROVIDER_UNREACHABLE"
  | "PROVIDER_NO_RESPONSE"
  | "PROVIDER_ERROR"
  | "CRASH_RECOVERY"
  | null;

export type MeetingPromptVariant = "detected" | "starting" | "underway";

/** An app holding the microphone, as meeting detection names it. */
export interface MeetingDetectionApp {
  id: string;
  name: string;
}

export interface MeetingNotificationData {
  detectionId: string;
  source: string;
  key: string;
  event: { summary?: string | null } | null;
  variant: MeetingPromptVariant;
  joinUrl: string | null;
  /** Set while the org refuses meeting recording: the card can only join. */
  recordingRefusal?: Extract<
    MeetingError,
    | "POLICY_MEETING_RECORDING_DISABLED"
    | "POLICY_UNRESOLVABLE"
    | "POLICY_EXTERNAL_ATTENDEES"
    | "POLICY_ATTENDEES_UNVERIFIABLE"
  >;
  /** Apps behind an uncorroborated audio prompt that the card may offer to ignore. */
  apps?: MeetingDetectionApp[];
}

export interface MeetingFolderRef {
  folderId: number;
  spaceId: number;
}
export interface MeetingExistingNote {
  noteId: number;
  spaceId: number;
  folderId: number | null;
  spaceName: string;
  folderName: string | null;
  shared: boolean;
}
export interface MeetingDestinationContext {
  folders: FolderItem[];
  // The active workspace's Private and its teamspaces.
  spaces: SpaceItem[];
  // The active workspace's Private, where a new folder goes unless the user picks another space.
  privateSpaceId: number | null;
  defaultDestination: MeetingFolderRef | null;
  selectedDestination: MeetingFolderRef | null;
  recentDestinations: MeetingFolderRef[];
  existingNote: MeetingExistingNote | null;
}

export interface MeetingSurfaceState {
  revision: number;
  mode: "closed" | "list" | "form";
  contentHeight: number;
  regions: { x: number; y: number; width: number; height: number }[];
  focus: "request" | "release" | "keep";
}

export type MeetingError =
  | "STALE_NOTIFICATION"
  | "INVALID_REQUEST"
  | "FOLDERS_UNAVAILABLE"
  | "FOLDER_UNAVAILABLE"
  | "SPACE_UNAVAILABLE"
  | "FOLDER_NAME_REQUIRED"
  | "FOLDER_NAME_TAKEN"
  | "CREATE_FAILED"
  | "LINKED_NOTE_CHANGED"
  | "NOTE_UNAVAILABLE"
  | "START_FAILED"
  | "POLICY_MEETING_RECORDING_DISABLED"
  | "POLICY_EXTERNAL_ATTENDEES"
  | "POLICY_ATTENDEES_UNVERIFIABLE"
  | "POLICY_UNRESOLVABLE";

export type MeetingResult<T> =
  | { success: true; value: T }
  | { success: false; code: MeetingError; context?: MeetingDestinationContext };

/** Why auto-end concluded the meeting is over. */
export type MeetingAutoEndReason = "mic-released" | "silence" | "process-exit";

export interface MeetingAutoEndRequest {
  sessionId: string;
  reason?: MeetingAutoEndReason;
}

/** Fields a main-process handler resolves with in place of a rejected Error. */
export interface IpcErrorFields {
  error: string;
  code?: string;
  messageKey?: string;
  messageParams?: Record<string, string | number>;
  settingsTarget?: string;
  technicalDetails?: TechnicalErrorDetailsData;
  status?: number;
  surface?: "transcription" | "llm";
}

/**
 * Proxied-transcription IPC results. `ipcMain.handle` drops custom error props on
 * rejection, so these handlers resolve with a serialized error instead of throwing.
 */
export type ProxyTranscriptionResult<SuccessFields = unknown> =
  | ({ text: string; model?: string; error?: undefined } & SuccessFields)
  | (IpcErrorFields & { text?: undefined });

export interface AuthTokenState {
  token: string | null;
  generation: number;
}

export interface AuthTokenMutationResult extends AuthTokenState {
  success: boolean;
  code?: string;
}

/** The validated account scope the main process holds, as seen by any window. */
export interface ActiveAccountScope {
  accountId: string;
  authGeneration: number;
}

export interface NoteWriteGuard {
  accountId: string | null;
  authGeneration: number;
}

// What main's database is scoped to: the signed-in account (null signed out),
// and whose rows are in view (signed out, the device's only account, if any).
export interface DatabaseAccountScope {
  accountId: string | null;
  visibleAccountId: string | null;
}

export interface TranscriptionItem {
  id: number;
  text: string;
  raw_text: string | null;
  timestamp: string;
  created_at: string;
  has_audio: number;
  audio_duration_ms: number | null;
  provider: string | null;
  model: string | null;
  status: TranscriptionStatus;
  error_message: string | null;
  error_code: TranscriptionErrorCode;
  route_kind?: string | null;
  client_transcription_id: string;
  account_id?: string | null;
  cloud_id: string | null;
  sync_status: "synced" | "pending" | "error";
  deleted_at: string | null;
}

export type AnalyticsMode = "local" | "freewhispr_cloud" | "byok" | "self_hosted" | "unknown";

export interface AnalyticsEventInput {
  eventId: string;
  wordCount: number;
  occurredAt: string;
  localDate: string;
  spokenDurationMs?: number | null;
  mode: AnalyticsMode;
  provider?: string | null;
  model?: string | null;
}

export interface PendingAnalyticsEvent {
  event_id: string;
  occurred_at: string;
  local_date: string;
  word_count: number;
  spoken_duration_ms: number | null;
  mode: AnalyticsMode;
  provider: string | null;
  model: string | null;
  counter_version: number;
}

export interface PendingAnalyticsClear {
  cleared_through: string;
}

export interface AnalyticsSyncContext {
  accountId: string;
  authGeneration: number;
}

export interface AnalyticsDailyBucket {
  date: string;
  words: number;
  dictations: number;
  spokenDurationMs: number;
}

export interface AnalyticsSummary {
  totalWords: number;
  totalDictations: number;
  totalSpokenDurationMs: number;
  averageWpm: number | null;
  currentStreakDays: number;
  longestStreakDays: number;
  wpmCoveragePercent: number;
  daily: AnalyticsDailyBucket[];
  historyBackfillRetryRequired?: boolean;
}

export type LeaderboardMetric =
  "total_words" | "words_per_minute" | "current_daily_streak" | "desktop_words" | "mobile_words";

export type LeaderboardRange = "week" | "all";

export interface AnalyticsParticipation {
  configured: boolean;
  enabled: boolean;
  updatedAt: string | null;
}

export interface LeaderboardMember {
  userId: string;
  name: string | null;
  // Withheld (null) on a domain board, where a shared mail suffix is the only
  // thing the listed people have in common.
  email: string | null;
  image: string | null;
  totalWords: number;
  desktopWords: number;
  mobileWords: number;
  averageWpm: number | null;
  currentStreakDays: number;
  rank: number;
}

export type LeaderboardAccessState =
  "ready" | "invite" | "accept_invite" | "request_join" | "create";

export interface LeaderboardAccessScope {
  key: string;
  kind: "workspace" | "domain";
  id: string;
  name: string;
  memberCount: number;
  state: "ready" | "invite";
  role: WorkspaceRole | null;
}

export interface LeaderboardAccess {
  state: LeaderboardAccessState;
  scopes: LeaderboardAccessScope[];
  domain: string | null;
  colleagueCount: number;
  invitation: {
    workspaceId: string;
    workspaceName: string;
    inviterName: string | null;
  } | null;
  joinableWorkspace: {
    id: string;
    name: string;
    memberCount: number;
    requestState: "none" | "pending";
  } | null;
}

export interface Leaderboard {
  scope: {
    key: string;
    kind: "workspace" | "domain";
    id: string;
    name: string;
  };
  viewerUserId: string | null;
  metric: LeaderboardMetric;
  range: LeaderboardRange;
  weekStart: string | null;
  availableWeekStarts: string[];
  leaders: LeaderboardMember[];
  members: LeaderboardMember[];
  totalMembers: number;
  viewerRank: number | null;
  page: number;
  pageSize: number;
  generatedAt: string;
  refreshAfterSeconds: number;
}

// Where a folder name is already used in the space: a parent's id, or null at the
// top level. Or a default folder's name, which no subfolder in Private takes.
export interface FolderNameClash {
  takenName?: string;
  takenInFolderId?: number | null;
  reservedName?: string;
}

export interface DeviceNoteFolder {
  id: number;
  name: string;
  is_default: number;
  noteCount: number;
}

export interface DeviceNoteSummary {
  id: number;
  title: string;
  folder_id: number | null;
  created_at: string;
  updated_at: string;
  note_type: NoteItem["note_type"];
}

export interface DeviceNotesList {
  folders: DeviceNoteFolder[];
  notes: DeviceNoteSummary[];
}

export type DeviceNote = Pick<
  NoteItem,
  | "id"
  | "title"
  | "content"
  | "enhanced_content"
  | "transcript"
  | "participants"
  | "note_type"
  | "created_at"
  | "updated_at"
  | "audio_duration_seconds"
  | "folder_id"
>;

export interface DeviceNotesFailure {
  success: false;
  code: string;
  error: string;
}

export interface NoteItem {
  id: number;
  title: string;
  content: string;
  enhanced_content: string | null;
  enhancement_prompt: string | null;
  /** The client_id of the template that produced enhanced_content. */
  enhancement_template_id: string | null;
  enhanced_at_content_hash: string | null;
  note_type: "personal" | "meeting" | "upload";
  source_file: string | null;
  audio_duration_seconds: number | null;
  folder_id: number | null;
  space_id: number;
  transcript: string | null;
  calendar_event_id: string | null;
  participants: string | null;
  diarization_enabled: number | null;
  expected_speaker_count: number | null;
  cloud_id: string | null;
  is_shared: number;
  share_token: string | null;
  // The note's owner (CloudNote.user_id) — who created it, not who last
  // edited it. Only populated from the cloud; NULL on local-only rows and on
  // team notes mirrored before ownership shipped (the UI fails closed on
  // those until the owner backfill fills them).
  owner_user_id?: string | null;
  created_by_user_id?: string | null;
  // Last cloud editor; only populated on cloud pull (local edits don't set it).
  updated_by_user_id?: string | null;
  // Server updated_at this device last acked (push response or pull); echoed
  // as base_updated_at on the next PATCH. Null = pre-guard row, pushes LWW.
  cloud_updated_at?: string | null;
  cloud_revision?: number | null;
  cloud_create_rejected?: number;
  cloud_create_pending?: string | null;
  content_sync_operation?: "set" | "clear" | null;
  enhanced_content_sync_operation?: "set" | "clear" | null;
  // Local-only counters distinguish later edits/Undo from an in-flight snapshot.
  content_edit_generation?: number;
  enhanced_content_edit_generation?: number;
  created_at: string;
  updated_at: string;
  client_note_id: string;
  // folder_link_pending: nothing changed but the folder link still to send.
  sync_status: "synced" | "pending" | "error" | "folder_link_pending";
  deleted_at: string | null;
  // Computed by getNoteByClientId and getNoteForCloudRow while a parent folder
  // DELETE awaits its server result. Held notes stay hidden and must not be
  // pulled/queued alone.
  folder_delete_pending?: number;
  // 1 while a cloud-backed row that left a team space still owes its scope
  // retraction push (D6); cleared when the row settles.
  left_team?: number;
}

// Immutable view of every local field that affects a note push. The main
// process compares this atomically when the cloud response returns, so an
// in-flight create/PATCH cannot settle a newer edit or a purged identity.
export type NotePushSnapshot = Pick<
  NoteItem,
  | "client_note_id"
  | "title"
  | "content"
  | "enhanced_content"
  | "enhancement_prompt"
  | "enhancement_template_id"
  | "enhanced_at_content_hash"
  | "note_type"
  | "source_file"
  | "audio_duration_seconds"
  | "folder_id"
  | "space_id"
  | "transcript"
  | "calendar_event_id"
  | "participants"
  | "diarization_enabled"
  | "expected_speaker_count"
  | "created_at"
  | "updated_at"
  | "sync_status"
  | "deleted_at"
  | "cloud_updated_at"
  | "cloud_revision"
  | "content_sync_operation"
  | "enhanced_content_sync_operation"
  | "content_edit_generation"
  | "enhanced_content_edit_generation"
  | "left_team"
>;

export type NoteCreateSnapshot = NotePushSnapshot;
export type NoteUpdateSnapshot = NotePushSnapshot;

// The copy a pulled delete decided from. Must mirror NOTE_PULLED_DELETE_FIELDS
// in src/helpers/database.js.
export type NoteDeleteExpectation = Pick<
  NoteItem,
  "client_note_id" | "cloud_id" | "sync_status" | "deleted_at" | "updated_at"
>;

export interface NoteCreateAckResult {
  success: boolean;
  outcome:
    | "synced"
    | "pending"
    | "already-linked"
    | "orphaned"
    | "unresolved"
    | "awaiting-cloud"
    | "conflict";
  note?: NoteItem;
}

export interface NoteCreateAckWriteOptions {
  expectedAuthGeneration?: number;
  settleIfUnchanged?: boolean;
  cloudRevision?: number | null;
  // The server refused the create without writing it (write_applied: false).
  writeRejected?: boolean;
  cloudNote?: NoteCloudText;
  requiresReconciliation?: boolean;
  reconcilePending?: boolean;
  localFolderId?: number | null;
  localSpaceId?: number;
}

// A cloud note row's text fields, as a pull or a write response carries them.
export interface NoteCloudText {
  content?: string | null;
  enhanced_content?: string | null;
  enhancement_prompt?: string | null;
  enhanced_at_content_hash?: string | null;
  enhancement_template_id?: string | null;
  content_state?: "set" | "clear" | null;
  enhanced_content_state?: "set" | "clear" | null;
}

export interface NoteCloudBaseOptions {
  // The user chose Keep on the conflict banner.
  keepLocal?: boolean;
  // The conflicting cloud copy Keep merges against: fields this device never
  // edited take its values.
  cloudNote?: NoteCloudText;
}

export interface NoteUpdateAckResult {
  success: boolean;
  outcome: "synced" | "pending" | "identity-changed";
  changes: number;
  // Present when the ack took the server's copy of a text field.
  note?: NoteItem;
}

export type ShareVisibility = "private" | "link" | "domain" | "invited";

export type NotePermission = "owner" | "editor" | "viewer";

// "space" only appears as the implicit grant of a teamspace note's members.
export type NoteAccessPrincipalType = "user" | "email" | "team" | "space" | "folder" | "workspace";

export interface NoteAccessPrincipal {
  type: NoteAccessPrincipalType;
  id: string | null;
  email: string | null;
  name: string | null;
  image: string | null;
  member_count: number | null;
}

export interface NoteAccessGrant {
  id: string;
  principal: NoteAccessPrincipal;
  permission: Exclude<NotePermission, "owner">;
  source: "direct" | "team" | "space" | "folder" | "workspace";
  inherited: boolean;
  pending: boolean;
  created_at: string;
  updated_at: string;
}

export interface NoteAccessState {
  owner: NoteAccessPrincipal;
  grants: NoteAccessGrant[];
  my_permission: NotePermission;
  can_manage_access: boolean;
  can_manage_inherited_access: boolean;
}

export interface ShareSettings {
  visibility: ShareVisibility;
  token_prefix: string | null;
  domain_allowlist: string[];
  updated_by_user_id: string | null;
  updated_at: string | null;
}

export interface NoteShareInvitation {
  id: string;
  email: string;
  invited_by_user_id: string;
  accepted_at: string | null;
  revoked_at: string | null;
  last_emailed_at: string | null;
  created_at: string;
}

export interface FolderItem {
  id: number;
  name: string;
  is_default: number;
  sort_order: number;
  space_id: number;
  parent_folder_id: number | null;
  created_at: string;
  updated_at: string;
  client_folder_id: string;
  cloud_id: string | null;
  sync_status: "synced" | "pending" | "error";
  deleted_at: string | null;
  // The local account that owns a private folder; NULL for team folders and
  // device-owned ones not yet bound to an account's cloud.
  account_id?: string | null;
  // 1 while a cloud-backed row that left a team space still owes its scope
  // retraction push (D6); cleared when the row settles.
  left_team?: number;
}

export type FolderPushSnapshot = Pick<
  FolderItem,
  | "client_folder_id"
  | "name"
  | "is_default"
  | "sort_order"
  | "space_id"
  | "parent_folder_id"
  | "created_at"
  | "updated_at"
  | "sync_status"
  | "deleted_at"
  | "left_team"
>;

export interface FolderAckResult {
  success: boolean;
  outcome: "synced" | "pending" | "already-linked" | "identity-changed" | "unresolved";
  changes: number;
}

/** A team assigned to a space, as mirrored from GET /api/me/spaces. */
export interface SpaceTeamRef {
  id: string;
  name: string;
  // Explicit team membership role, if any (workspace admins may have none).
  my_role?: "admin" | "member" | null;
  // Per-assignment cap on what the team conveys (space_teams.access): its
  // team admins are space admins only when this is 'admin'. Absent on
  // mirrors written before the API shipped it; those rows are 'admin'.
  access?: "admin" | "member";
}

export interface SpaceItem {
  id: number;
  client_space_id: string;
  cloud_space_id: string | null;
  // Retained only for unambiguous adoption of pre-spaces team rows.
  cloud_team_id?: string | null;
  workspace_id: string | null;
  // A private space's account: one per account and workspace. Null on team
  // spaces and on the signed-out stand-in.
  account_id?: string | null;
  // 1 on the account's default private space once its default workspace is
  // bound. Not the API's is_default on workspaces or teamspaces.
  is_default_private?: number;
  kind: "private" | "team";
  name: string;
  emoji: string | null;
  sort_order: number;
  // Server-computed effective role: direct grant or best role across assigned
  // teams (ws owner/admin ⇒ admin).
  my_role: "admin" | "member" | null;
  // Direct space_members grant, null when access comes only via teams or the
  // workspace role. Absent on mirrors written before the API shipped it.
  my_direct_role?: TeamRole | null;
  // Server-computed permissions for the caller. Absent on mirrors written
  // before the API shipped it; read through spaceCan() so the role fallback applies.
  capabilities?: SpaceCapabilities | null;
  // Server-computed deduped union of direct members and assigned team rosters.
  member_count: number | null;
  teams: SpaceTeamRef[];
  sync_status: "synced" | "pending" | "error";
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

// Why main refused a move: a teamspace note or folder the cloud already has stays there (D31).
export type MoveRefusalCode = "team_row_synced";

export interface NoteMutationResult {
  success: boolean;
  note?: NoteItem;
  error?: string;
  code?: MoveRefusalCode;
}

export interface WorkspaceScope {
  activeWorkspaceId: string | null;
  defaultWorkspaceId: string | null;
  accountId?: string | null;
}

export interface DictionaryEntryItem {
  id: number;
  account_id?: string | null;
  word: string;
  source: "manual" | "learned";
  created_at: string;
  updated_at: string;
  client_dict_id: string;
  cloud_id: string | null;
  sync_status: "synced" | "pending" | "error";
  deleted_at: string | null;
  // Set once the word was shared into a team list; the row stays live.
  shared_at: string | null;
  // 1 while a local set or clear of shared_at awaits its push.
  shared_at_dirty?: number;
  // 1 on a local tombstone of a moved word whose shared copy went.
  fallback_retired?: number;
}

export interface SnippetEntryItem {
  id: number;
  account_id?: string | null;
  trigger: string;
  replacement: string;
  created_at: string;
  updated_at: string;
  client_snippet_id: string;
  cloud_id: string | null;
  sync_status: "synced" | "pending" | "error";
  deleted_at: string | null;
}

export type WorkspaceRole = "owner" | "admin" | "member";

// Server-computed permissions, snake_case as sent by the API.
export interface WorkspaceCapabilities {
  manage_members: boolean;
  manage_teams: boolean;
  create_spaces: boolean;
  manage_settings: boolean;
  manage_billing: boolean;
  delete_workspace: boolean;
  transfer_ownership: boolean;
  leave: boolean;
  // The one plan gate a capability reflects: it tells a paywall from a missing permission.
  // Absent from an older API or a cache written before it, which reads as allowed.
  create_teams?: boolean;
}

export interface SpaceCapabilities {
  edit_notes: boolean;
  manage_members: boolean;
  manage_settings: boolean;
  leave: boolean;
}

// Who to ask for access to a space: its admins, as GET /api/workspaces/:id/spaces lists them.
export interface SpaceAdminContact {
  user_id: string;
  name: string | null;
  email: string;
  image: string | null;
}

// A row of the workspace's space directory, which lists spaces the caller may not be in (yet).
export interface WorkspaceSpace {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  emoji: string | null;
  member_count: number;
  teams: { id: string; name: string; access?: TeamRole }[];
  // Everything below is absent from an older API.
  is_default?: boolean;
  is_open?: boolean;
  admins?: SpaceAdminContact[];
  my_role?: TeamRole | null;
  my_direct_role?: TeamRole | null;
  capabilities?: SpaceCapabilities | null;
  can_join?: boolean;
  // The caller is the only admin, so leaving or demoting themselves is refused.
  sole_admin?: boolean;
}

export interface SpaceInvitation {
  id: string;
  email: string;
  role: TeamRole;
  /** The role accepting gives across the workspace. An older API leaves it out. */
  workspace_role?: TeamRole;
  expires_at: string;
  created_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  created_by_user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: string;
  status: string;
  trial_ends_at: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  seats: number;
  // Optional: absent from API responses that predate unified billing.
  seats_used?: number;
  // Absent before API release 4.
  seat_limit?: number;
  created_at: string;
  updated_at: string;
  role: WorkspaceRole;
  is_billable?: boolean;
  billing_manager?: string | null;
  // Absent before API release 4.
  billing_manager_email?: string | null;
  member_count?: number;
  invitation_count?: number;
  // Absent on API responses that predate capabilities; read through workspaceCan().
  capabilities?: WorkspaceCapabilities;
  has_subscription?: boolean;
  // The caller's own default workspace (only the account it was made for sees true).
  is_default: boolean;
  // Some account's default workspace, the caller's or another member's.
  is_account_default: boolean;
  // Absent on API responses that predate workspace icons.
  icon_url?: string | null;
}

export interface OwnedMemberContent {
  user_id: string;
  owned_notes: number;
  owned_spaces: number;
}

export interface MemberRemovalPreview {
  members: OwnedMemberContent[];
  already_removed: string[];
  transfer_required: boolean;
}

export interface MemberRemovalResult {
  removed: string[];
  already_removed: string[];
  transferred: { to: string; notes: number; spaces: number } | null;
}

export type InvitationBatchStatus =
  "invited" | "invalid_email" | "already_member" | "already_invited" | "directory_required";

export interface InvitationBatchResult {
  results: Array<{
    email: string;
    status: InvitationBatchStatus;
    email_sent?: boolean;
    /** With already_invited: that invitation now carries what the request named. Older APIs leave it out. */
    grants_added?: boolean;
  }>;
}

export interface MemberTeamRef {
  id: string;
  name: string;
}

export interface WorkspaceMember {
  user_id: string;
  role: WorkspaceRole;
  is_billable?: boolean;
  joined_at: string;
  email: string;
  name: string | null;
  image: string | null;
  teams?: MemberTeamRef[]; // absent from APIs before release 3
}

export type TeamRole = "admin" | "member";

export interface TeamCapabilities {
  manage_members: boolean;
  manage_settings: boolean;
  leave: boolean;
}

export interface Team {
  id: string;
  workspace_id: string;
  name: string;
  slug: string;
  description: string | null;
  emoji?: string | null;
  created_at: string;
  updated_at: string;
  member_count?: number;
  // Everything below is absent from an older API.
  directory_synced?: boolean;
  my_role?: TeamRole | null;
  my_direct_role?: TeamRole | null;
  capabilities?: TeamCapabilities;
  // The caller is the only admin, so leaving or stepping down is refused.
  sole_admin?: boolean;
  spaces?: { id: string; name: string; emoji: string | null; access: TeamRole }[];
}

export interface TeamInvitation {
  id: string;
  email: string;
  workspace_role: "admin" | "member";
  expires_at: string;
  created_at: string;
}

export interface WorkspaceGuestNote {
  id: string;
  title: string | null;
  permission: "viewer" | "editor";
  visibility: "link" | "domain" | "invited";
}

export interface WorkspaceGuest {
  email: string;
  name: string | null;
  image: string | null;
  notes: WorkspaceGuestNote[];
}

export interface GuestRemoval {
  removed: string[];
  not_found: string[];
  skipped_members: string[];
  link_shared_note_ids: string[];
}

export interface TeamMember {
  user_id: string;
  role: TeamRole;
  joined_at: string;
  email: string;
  name: string | null;
  image: string | null;
}

export interface WorkspaceInvitation {
  id: string;
  email: string;
  workspace_role: WorkspaceRole;
  team_ids: string[];
  invited_by_user_id: string;
  expires_at: string;
  created_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
}

export interface JoinableMember {
  name: string | null;
  email: string;
  image: string | null;
}

/**
 * A workspace the signed-in user can act on, from GET /api/me/joinable.
 * `source` is why they can see it, `mode` is what the button does: a direct
 * invitation joins, while a company-domain match only earns the right to ask
 * an admin. Enterprise SSO and SCIM provision through the SSO callback.
 */
export interface JoinableWorkspace {
  source: "invitation" | "domain";
  mode: "join" | "request";
  request_state: "none" | "pending";
  invitation_id: string | null;
  workspace_id: string;
  workspace_name: string;
  workspace_slug: string;
  role: WorkspaceRole;
  member_count: number;
  members: JoinableMember[];
  inviter_name: string | null;
  inviter_email: string | null;
}

export interface WorkspaceJoinRequest {
  id: string;
  user_id: string;
  name: string | null;
  email: string;
  image: string | null;
  created_at: string;
}

export interface InvitationPreview {
  id: string;
  email: string;
  workspace_role: WorkspaceRole;
  team_ids: string[];
  /** Live spaces the invite grants directly; absent from APIs that predate space grants. */
  space_names?: string[];
  expires_at: string;
  workspace_id: string;
  workspace_name: string;
  workspace_slug: string;
  inviter_name: string | null;
  inviter_email: string | null;
}

export interface WorkspaceApiKey {
  id: string;
  name: string;
  key_prefix: string;
  scopes: string[];
  last_used_at: string | null;
  expires_at: string | null;
  created_at: string;
  created_by_user_id: string | null;
  description: string | null;
}

export interface NewWorkspaceApiKey extends WorkspaceApiKey {
  key: string;
}

export interface TemplateSection {
  heading: string;
  instruction: string;
}

/** A template writes the AI summary; an action edits it or answers in the note chat. */
export type ActionKind = "template" | "action";
export type ActionOutput = "summary" | "chat";

export interface ActionItem {
  id: number;
  /** Stable across devices: a built-in's translation key, otherwise a UUID. */
  client_id: string;
  kind: ActionKind;
  name: string;
  description: string;
  /** A template's context, or an action's instructions. */
  prompt: string;
  sections: TemplateSection[] | null;
  output: ActionOutput | null;
  icon: string;
  is_builtin: number;
  sort_order: number;
  translation_key: string | null;
  created_at: string;
  updated_at: string;
}

export interface GpuDevice {
  index: number;
  uuid: string;
  name: string;
  vramMb: number;
}

export interface GpuInfo {
  hasNvidiaGpu: boolean;
  gpuName?: string;
  driverVersion?: string;
  vramMb?: number;
  computeCap?: number;
  /** Whether the card meets the shipped CUDA build's minimum compute capability. */
  cudaSupported?: boolean;
}

export interface CudaWhisperStatus {
  downloaded: boolean;
  downloading: boolean;
  path: string | null;
  gpuInfo: GpuInfo;
  /** CUDA fell back to CPU on this machine and stays off until retried. */
  gpuFailed?: boolean;
  /** The whisper-server error line saved with that failure; null when none was readable. */
  gpuFailReason?: string | null;
  /** The pack the GPU card describes: the one every whisper start picks, else
   * an installed pack that failed (#1736). At most one pack reports true. */
  inUse?: boolean;
  /** An older release installed the pack and this version can't use it. */
  needsUpdate?: boolean;
  /** The bundled whisper-server is itself a GPU build and runs on the GPU, so no pack is offered. */
  bundledGpu?: boolean;
}

export interface VulkanWhisperStatus {
  downloaded: boolean;
  downloading: boolean;
  vulkan: VulkanGpuResult;
  hasNvidiaGpu: boolean;
  /** Vulkan fell back to CPU on this machine and stays off until retried. */
  gpuFailed?: boolean;
  /** The whisper-server error line saved with that failure; null when none was readable. */
  gpuFailReason?: string | null;
  /** The pack the GPU card describes: the one every whisper start picks, else
   * an installed pack that failed (#1736). At most one pack reports true. */
  inUse?: boolean;
  /** An older release installed the pack and this version can't use it. */
  needsUpdate?: boolean;
  /** The bundled whisper-server is itself a GPU build and runs on the GPU, so no pack is offered. */
  bundledGpu?: boolean;
}

export interface WhisperServerStatus {
  available: boolean;
  running: boolean;
  port: number | null;
  hostname: string;
  isRemote: boolean;
  modelPath: string | null;
  modelName: string | null;
  gpuBackend: "cuda" | "vulkan" | null;
  /** True only when the running server is actually using a local GPU backend. */
  gpuAccelerated: boolean;
}

export interface WhisperCheckResult {
  installed: boolean;
  working: boolean;
  error?: string;
}

export interface WhisperModelResult {
  success: boolean;
  model: string;
  downloaded: boolean;
  size_mb?: number;
  error?: string;
  code?: string;
  isDownloading?: boolean;
  isInstalling?: boolean;
  downloadProgress?: number;
  downloadedBytes?: number;
  totalBytes?: number;
}

export interface WhisperModelDeleteResult {
  success: boolean;
  model: string;
  deleted: boolean;
  freed_mb?: number;
  error?: string;
}

export interface WhisperModelsListResult {
  success: boolean;
  models: WhisperModelResult[];
  cache_dir: string;
}

export interface FFmpegAvailabilityResult {
  available: boolean;
  path?: string;
  error?: string;
}

export interface AudioDiagnosticsResult {
  platform: string;
  arch: string;
  resourcesPath: string | null;
  isPackaged: boolean;
  ffmpeg: { available: boolean; path: string | null; error: string | null };
  whisperBinary: { available: boolean; path: string | null; error: string | null };
  whisperServer: { available: boolean; path: string | null };
  modelsDir: string;
  models: string[];
}

export type SystemAudioMode = "native" | "loopback" | "portal" | "unsupported";
export type SystemAudioStrategy =
  "native" | "loopback" | "pipewire-loopback" | "wasapi-loopback" | "unsupported";

// Where a meeting recording started from and why it stopped, for the local audit log.
export type MeetingStartSource =
  "hotkey" | "tray" | "pill" | "prompt" | "calendar-join" | "record-button" | "new-note";
export type MeetingStopReason = "user" | "auto-end" | "policy" | "account-change" | "error";

export interface MeetingSystemAudioInterruption {
  systemAudioStrategy: SystemAudioStrategy;
  reason: "no_audio_delivered" | "device_invalidated" | "gone_quiet" | "loopback_takeover_failed";
  recovering: boolean;
}

export interface SystemAudioAccessResult {
  granted: boolean;
  status: "granted" | "denied" | "not-determined" | "restricted" | "unknown" | "unsupported";
  mode: SystemAudioMode;
  supportsPersistentGrant?: boolean;
  supportsPersistentPortalGrant?: boolean;
  supportsNativeCapture?: boolean;
  supportsOnboardingGrant?: boolean;
  requiresRuntimeSharePrompt?: boolean;
  strategy?: SystemAudioStrategy;
  restoreTokenAvailable?: boolean;
  portalVersion?: number | null;
  error?: string;
}

export interface ScreenRecordingAccessResult {
  granted: boolean;
  status: "granted" | "denied" | "not-determined" | "restricted" | "unknown" | "unsupported";
  supported: boolean;
  /** macOS only: granted mid-session, so capture stays broken until the app relaunches. */
  needsRelaunch?: boolean;
}

export type CloudReasonPurpose = "cleanup" | "assistant" | "translation" | "noteFormatting";

// Orukeet's audio language estimate, reported for the backend's per-user gate.
export interface OrukeetLanguageRoutingTelemetry {
  version: 1;
  mode: "shadow" | "supported-0.30" | "supported-0.10";
  auto: boolean;
  eligible: boolean;
  analyzedSeconds: number | null;
  topLanguage: string | null;
  topScore: number | null;
  supportedScore: number | null;
  legacyFallback: boolean;
  top05Fallback: boolean;
  candidate030: boolean | null;
  candidate010: boolean | null;
  selectedFallback: boolean;
  fallbackAvailable: boolean;
}
export interface OrukeetCleanupTelemetry {
  status: "complete" | "fallback" | "skipped";
  model?: "gemma-4-12b";
  processingMs?: number;
  queueMs?: number;
  firstTextMs?: number;
  inputTokens?: number;
  outputTokens?: number;
}
export interface OrukeetTelemetry {
  orukeetLanguageRouting?: OrukeetLanguageRoutingTelemetry;
  orukeetCleanup?: OrukeetCleanupTelemetry;
}

export interface SttDetectedLanguageFields {
  sttDetectedLanguage?: string;
  sttDetectedLanguageConfidence?: number;
  sttDetectedLanguageAudioSeconds?: number;
  sttDetectedLanguageStatus?: "detected" | "unknown";
}

export interface ScreenContextImage {
  mediaType: string;
  /** Base64 image bytes, no data-URL prefix. */
  data: string;
}

export interface UpdateCheckResult {
  code?: string;
  updateAvailable: boolean;
  version?: string;
  releaseDate?: string;
  files?: any[];
  releaseNotes?: string;
  message?: string;
}

export interface UpdateStatusResult {
  /** null while no verdict allows updates. */
  updateMode?: import("./policy").UpdateMode | null;
  policyReady?: boolean;
  /** The policy lookup failed with no verdict held; a check retries it. */
  policyUnavailable?: boolean;
  effectiveAutoUpdatesEnabled?: boolean;
  stagedUpdate?: boolean;
  updateAvailable: boolean;
  updateDownloaded: boolean;
  isDevelopment: boolean;
  isSupported: boolean;
}

export interface UpdateInfoResult {
  version?: string;
  releaseDate?: string;
  releaseNotes?: string | null;
  files?: any[];
}

export interface UpdateResult {
  code?: string;
  success: boolean;
  message: string;
}

export interface AppVersionResult {
  version: string;
}

export interface WhisperDownloadProgressData {
  type: "progress" | "verifying" | "installing" | "complete" | "error";
  model: string;
  percentage?: number;
  downloaded_bytes?: number;
  total_bytes?: number;
  error?: string;
  code?: string;
  result?: any;
  sequence?: number;
}

export interface LocalModelDownloadStatus {
  modelType: "whisper" | "parakeet" | "llm";
  modelId: string;
  phase: "downloading" | "verifying" | "installing";
  progress: number;
  downloadedBytes: number;
  totalBytes: number;
  sequence: number;
}

export interface ParakeetCheckResult {
  installed: boolean;
  working: boolean;
  supported?: boolean;
  path?: string;
  code?: string;
  message?: string;
  minimumMacOSVersion?: string;
}

export interface ParakeetModelResult {
  success: boolean;
  model: string;
  downloaded: boolean;
  path?: string;
  size_bytes?: number;
  size_mb?: number;
  error?: string;
  code?: string;
  isDownloading?: boolean;
  isInstalling?: boolean;
  downloadProgress?: number;
  downloadedBytes?: number;
  totalBytes?: number;
}

export interface ParakeetModelDeleteResult {
  success: boolean;
  model: string;
  deleted: boolean;
  freed_bytes?: number;
  freed_mb?: number;
  error?: string;
}

export interface ParakeetModelsListResult {
  success: boolean;
  models: ParakeetModelResult[];
  cache_dir: string;
}

export interface ParakeetDownloadProgressData {
  type: "progress" | "verifying" | "installing" | "complete" | "error";
  model: string;
  percentage?: number;
  downloaded_bytes?: number;
  total_bytes?: number;
  error?: string;
  code?: string;
  sequence?: number;
}

export interface ParakeetTranscriptionResult {
  success: boolean;
  text?: string;
  message?: string;
  error?: string;
}

export interface ParakeetDiagnosticsResult {
  platform: string;
  arch: string;
  resourcesPath: string | null;
  isPackaged: boolean;
  sherpaOnnx: { available: boolean; path: string | null };
  modelsDir: string;
  models: string[];
}

export interface PasteToolsResult {
  platform: "darwin" | "win32" | "linux";
  available: boolean;
  method: string | null;
  requiresPermission: boolean;
  isWayland?: boolean;
  xwaylandAvailable?: boolean;
  terminalAware?: boolean;
  hasNativeBinary?: boolean;
  hasUinput?: boolean;
  hasWtype?: boolean;
  isWlroots?: boolean;
  isCosmic?: boolean;
  wlCopyMissing?: boolean;
  tools?: string[];
  recommendedInstall?: string;
}

export type GpuBackend = "vulkan" | "cpu" | "metal" | null;

export interface LlamaServerStatus {
  available: boolean;
  running: boolean;
  port: number | null;
  modelPath: string | null;
  modelName: string | null;
  backend: GpuBackend;
  gpuAccelerated: boolean;
}

export interface VulkanGpuResult {
  available: boolean;
  deviceName?: string;
  reason?: string;
  error?: string;
}

export interface ComputerProfile {
  platform: "darwin" | "win32" | "linux";
  arch: string; // process.arch
  name: string | null; // "MacBook Pro", "Dell XPS 13 9310"; null = use the generic name
  formFactor: "laptop" | "desktop";
  processorName: string; // "Apple M5 Pro", "Intel Core i5-1235U"
  appleChip: { generation: number; tier: "" | "Pro" | "Max" | "Ultra" } | null;
  memoryGb: number; // installed GB: a Mac's own figure, Windows' modules, else snapped from usable; 0 = unread
  graphicsName: string | null; // null on Apple chips (UI shows "Built into chip")
  nvidia: { name: string; vramMb: number | null } | null;
  parakeetSupported: boolean; // getParakeetCapability().supported (macOS 15.5 rule)
  systemLanguages: string[]; // preferred system languages, as tags, e.g. ["pt-BR", "en-US"]
}

/** What onboarding's local setup downloads: a speech model, a text model or the graphics pack. */
export type LocalSetupDownloadKind = "whisper" | "parakeet" | "llm" | "llamaVulkan";

/** Free space where local models download, and the room each download kind reserves. */
export interface LocalSetupSpace {
  availableBytes: number;
  /** The room each kind reserves while it downloads and unpacks (main's disk checks). */
  factors: Record<LocalSetupDownloadKind, number>;
}

export interface LlamaVulkanStatus {
  supported: boolean;
  downloaded: boolean;
  downloading?: boolean;
  error?: string;
}

export interface LlamaVulkanDownloadProgress {
  downloaded: number;
  total: number;
  percentage: number;
}

export interface LocalLLMModelStatus extends ModelDefinition {
  providerId?: string;
  providerName?: string;
  isDownloaded: boolean;
  isDownloading: boolean;
  downloadProgress: number;
  downloadedSize: number;
  totalSize: number;
  path: string | null;
}

export type LocalLLMDownloadProgressEvent =
  | {
      type?: "progress";
      modelId: string;
      progress: number;
      downloadedSize: number;
      totalSize: number;
      sequence?: number;
    }
  | {
      type: "complete";
      modelId: string;
      progress: 100;
      downloadedSize?: number;
      totalSize?: number;
      sequence?: number;
    }
  | {
      type: "error";
      modelId: string;
      error: string;
      code?: string;
      details?: unknown;
      sequence?: number;
    };

export interface ConversationPreview {
  device_only?: number;
  id: number;
  account_id?: string | null;
  title: string;
  created_at: string;
  updated_at: string;
  archived_at?: string | null;
  cloud_id?: string | null;
  client_conversation_id?: string;
  sync_status?: "synced" | "pending" | "error";
  deleted_at?: string | null;
  // Computed for sync lookups while the parent folder delete is unresolved.
  folder_delete_pending?: number;
  message_count: number;
  last_message?: string | null;
  last_message_role?: "user" | "assistant" | "system" | null;
  /** Set on a fork once the chat it was copied from is on this device. */
  parent_conversation_id?: number | null;
  /** The note the chat was started from, joined in by the Chat list queries. */
  note_id?: number | null;
  note_title?: string | null;
  note_deleted_at?: string | null;
  /** That note's space, for the Chat list's workspace scope. */
  note_space_id?: number | null;
}

export interface AgentMessageRow {
  id: number;
  conversation_id: number;
  role: "user" | "assistant" | "system";
  content: string;
  metadata?: string;
  created_at: string;
}

export interface AgentConversationWithMessages {
  device_only?: number;
  space_id?: number | null;
  folder_id?: number | null;
  note_space_id?: number | null;
  note_deleted_at?: string | null;
  id: number;
  title: string;
  note_id?: number | null;
  /** Main's live ownership claim; never stored or uploaded. */
  has_active_turn?: boolean;
  archived_at?: string;
  cloud_id?: string | null;
  client_conversation_id?: string | null;
  cloud_create_attempted?: number;
  created_at: string;
  updated_at: string;
  parent_conversation_id?: number | null;
  /** The parent's client id, which every device shares. */
  parent_client_conversation_id?: string | null;
  /** Text the fork was made from, sent as context with its next request. */
  fork_context?: string | null;
  /** The parent's title, while the parent still exists. */
  parent_title?: string | null;
  /** How many of a fork's first messages it copied from its parent. */
  fork_message_count?: number | null;
  messages: AgentMessageRow[];
}

export interface ConversationCreateSnapshot {
  client_conversation_id?: string | null;
  title: string;
  updated_at: string;
  message_count: number;
}

export interface ConversationCreateAckResult {
  success: boolean;
  outcome: "synced" | "changed" | "already-linked" | "delete-pending" | "orphaned" | "unresolved";
  cloud_id?: string | null;
}

export interface CloudRowWriteOptions {
  newKeyIfTaken?: boolean;
}

// Main refused a sync write because the sign-in that read or fetched it was
// replaced.
export interface StaleSyncWrite {
  success: false;
  changes: 0;
  stale: true;
}

export interface PrivatePlacementBackupCandidates {
  notes: string[];
  folders: string[];
}

export interface PrivatePlacementBackupRow {
  id: number;
  cloud_id: string;
  client_id: string;
  workspace_id: string;
}

export type OnboardingDemoKind = "dictation" | "assistant";
/**
 * "partial" streams the transcript, "processing" carries the final transcript,
 * "replying" streams the assistant demo's reply, and "level" mirrors the
 * microphone level while listening.
 */
export type OnboardingDemoStatus =
  "listening" | "level" | "processing" | "partial" | "replying" | "success" | "error";
export interface OnboardingDemoEvent {
  demoId: string;
  kind: OnboardingDemoKind;
  status: OnboardingDemoStatus;
  text?: string;
  message?: string;
  /** Tool the assistant is running while it replies (a tool registry name). */
  tool?: string;
  /** Microphone input level, 0..1, on "level" events. */
  level?: number;
}

/**
 * What the agent window shows: the pill, the composer above it, the modal, or
 * (standalone) a card the turn waits on, above the compact pill.
 */
export type AgentWindowLayout = "pill" | "typing" | "standalone" | "modal";

/** The agent window's voice take, which keeps dictation off the microphone while recording. */
export type AgentVoiceState = "idle" | "recording" | "transcribing";

/** A conversational wake-word command, sent from the dictation window to the agent window. */
export interface AgentWindowCommand {
  text: string;
  /** Base64 screenshot without a data-URL prefix. */
  attachment: { image: string; mediaType: string } | null;
  /** Text selected in another app when the command was spoken. */
  selectedContext: { text: string; source: "external" } | null;
  /** When the command was spoken (ISO), so main can refuse it after an account change. */
  spokenAt?: string;
}

export interface ReferralItem {
  id: string;
  email: string;
  name: string | null;
  status: "pending" | "completed" | "rewarded";
  created_at: string;
  first_payment_at: string | null;
}

declare global {
  interface Window {
    commitHeldSpaceDeletes?: () => Promise<void>;
    electronAPI: {
      // Basic window operations
      setOnboardingWindowMode?: (
        mode: "compact" | "expanded" | "local-setup" | "restore"
      ) => Promise<boolean>;
      setOnboardingActive?: (active: boolean) => Promise<boolean>;
      openPermissionGuide?: (state: PermissionGuideState) => Promise<boolean>;
      closePermissionGuide?: () => Promise<boolean>;
      getPermissionGuideState?: () => Promise<PermissionGuideState | null>;
      permissionGuideAction?: (action: PermissionGuideAction) => void;
      startPermissionGuideDrag?: (
        target: Pick<PermissionGuideState, "sessionId" | "permission">
      ) => void;
      onPermissionGuideState?: (callback: (state: PermissionGuideState) => void) => () => void;
      onPermissionGuideAction?: (callback: (action: PermissionGuideAction) => void) => () => void;
      /** A global Esc for the window that registered it, while it records. */
      registerCancelHotkey?: (key: string) => Promise<unknown>;
      unregisterCancelHotkey?: () => Promise<{ success: boolean }>;
      onCancelHotkeyPressed?: (callback: () => void) => () => void;
      beginOnboardingDemo?: (session: { id: string; kind: OnboardingDemoKind }) => Promise<boolean>;
      endOnboardingDemo?: (id: string) => Promise<boolean>;
      stopOnboardingDemo?: (id: string) => Promise<boolean>;
      publishOnboardingDemoEvent?: (event: Omit<OnboardingDemoEvent, "demoId">) => Promise<boolean>;
      onOnboardingDemoEvent?: (callback: (event: OnboardingDemoEvent) => void) => () => void;
      testProviderConnection?: (config: {
        scope: "transcription" | "reasoning";
        provider: string;
        apiKey?: string;
        headers?: { name: string; value: string }[];
        baseUrl?: string;
        model?: string;
        clientId?: string;
        clientSecret?: string;
        environment?: string;
        tenant?: string;
      }) => Promise<{
        success: boolean;
        error?: string;
        errorCode?: string;
        status?: number;
        /** The provider gave no verdict (busy, down, unreachable); the setup may be used. */
        unverified?: boolean;
      }>;
      pasteText: (
        text: string,
        options?: {
          fromStreaming?: boolean;
          restoreClipboard?: boolean;
          allowClipboardFallback?: boolean;
          /** Paste exactly this text: no smart spacing, no AutoLearn. */
          raw?: boolean;
        }
      ) => Promise<
        | {
            success: true;
            pasted: boolean;
            reason?:
              "modifiers-held" | "accessibility-missing" | "wl-copy-missing" | "wl-copy-failed";
          }
        | {
            success: false;
            pasted: false;
            code: "ACCESSIBILITY_PERMISSION_REQUIRED";
            clipboardCopied: true;
          }
      >;
      captureSelectedText?: (options?: { probeEditable?: boolean }) => Promise<
        | {
            status: "selected";
            sessionId: string;
            text: string;
            characterCount: number;
          }
        | {
            /** A writable field has the caret, with nothing selected: an answer can be typed there. */
            status: "editable";
            sessionId: string;
          }
        | {
            status: "none" | "unavailable" | "target_changed" | "too_large";
            code?: string;
            characterCount?: number;
            maxCharacters?: number;
          }
      >;
      cancelSelectionEdit?: (sessionId: string) => Promise<void>;
      replaceSelectedText?: (
        sessionId: string,
        text: string,
        options?: { restoreClipboard?: boolean; allowClipboardFallback?: boolean }
      ) => Promise<{
        success: boolean;
        code?:
          | "invalid_replacement"
          | "session_expired"
          | "cancelled"
          | "target_changed"
          | "selection_unavailable"
          | "selection_changed"
          | "paste_failed"
          | "modifiers_held"
          | "wl_copy_missing"
          | "wl_copy_failed"
          | "selection_manager_unavailable";
        error?: string;
      }>;
      pasteAtCapturedTarget?: (
        sessionId: string,
        text: string
      ) => Promise<{ success: boolean; code?: string }>;
      hideWindow: () => Promise<void>;
      showDictationPanel: () => Promise<void>;
      openSettingsSection?: (
        section: SettingsTarget | ProviderSettingsTarget
      ) => Promise<{ success: boolean }>;
      captureDictationTarget?: () => Promise<{ success: boolean; pid: number | null }>;
      captureDictationAppCategory?: () => Promise<ToneAppCategory>;
      onToggleDictation: (callback: () => void) => () => void;
      onStartDictation?: (callback: () => void) => () => void;
      onStopDictation?: (callback: () => void) => () => void;
      onPrepareDictation?: (callback: () => void) => () => void;
      onCancelDictationPreparation?: (callback: () => void) => () => void;
      onDictationForceStopped?: (
        callback: (payload?: { reason?: "timeout" | "reset" | "manual" }) => void
      ) => () => void;
      micWarmHoldChanged?: (active: boolean) => void;
      dictationLifecycleStateChanged: (
        state: "idle" | "preparing" | "recording" | "processing",
        attempt: string,
        voiceAgentRequested?: boolean
      ) => Promise<boolean>;

      // STT config
      getSttConfig?: () => Promise<
        | ({
            success: boolean;
            dictation?: { mode: string };
            notes?: { mode: string };
            streamingProvider?: string;
            orukeetPipeline?: "gemma12";
            orukeetLanguageRouting?: "off" | "shadow" | "supported-0.30" | "supported-0.10";
          } & PolicyFailureMetadata)
        | null
      >;

      // Org policy (see src/types/policy.ts)
      getEffectivePolicy?: (options?: { refresh?: boolean }) => Promise<EffectivePolicySnapshot>;

      // Database operations
      saveTranscription: (
        text: string,
        rawText?: string | null,
        options?: {
          status?: TranscriptionStatus;
          errorMessage?: string | null;
          errorCode?: TranscriptionErrorCode;
          clientTranscriptionId?: string;
          analyticsOccurredAt?: string;
        }
      ) => Promise<{ id: number; success: boolean; transcription?: TranscriptionItem }>;
      getTranscriptions: (
        limit?: number,
        options?: { includeDiscarded?: boolean }
      ) => Promise<TranscriptionItem[]>;
      clearTranscriptions: () => Promise<{ cleared: number; success: boolean }>;
      deleteTranscription: (id: number) => Promise<{ success: boolean }>;
      getTranscriptionById: (id: number) => Promise<TranscriptionItem | null>;

      // Audio retention operations
      saveTranscriptionAudio: (
        id: number,
        audioBuffer: ArrayBuffer,
        metadata?: { durationMs?: number; provider?: string; model?: string }
      ) => Promise<{ success: boolean; path?: string }>;
      mergeAudioSegments: (
        segments: Array<{ buffer: ArrayBuffer; mimeType: string }>
      ) => Promise<
        | { success: true; buffer: ArrayBuffer; mimeType: "audio/webm" }
        | { success: false; error: string }
      >;
      getAudioPath: (id: number) => Promise<string | null>;
      showAudioInFolder: (id: number) => Promise<{ success: boolean }>;
      getAudioBuffer: (id: number) => Promise<ArrayBuffer | null>;
      deleteTranscriptionAudio: (id: number) => Promise<{ success: boolean }>;
      getAudioStorageUsage: () => Promise<{ fileCount: number; totalBytes: number }>;
      deleteAllAudio: () => Promise<{ deleted: number }>;
      syncRetentionSettings?: (settings: {
        audioRetentionDays: number;
        transcriptRetentionDays: number;
        dataRetentionEnabled: boolean;
        localHistoryPolicyResolved: boolean;
      }) => void;
      retryTranscription: (
        id: number,
        settings?: {
          useLocalWhisper: boolean;
          localTranscriptionProvider: string;
          cloudTranscriptionMode: string;
          cloudTranscriptionProvider: string;
          cloudTranscriptionModel: string;
          cloudTranscriptionBaseUrl?: string;
          cortiEnvironment?: string;
          cortiTenant?: string;
          parakeetModel: string;
          cohereModel: string;
          whisperModel: string;
          preferredLanguage?: string;
          translationSourceLanguage?: string;
          sarvamMode?: SarvamMode;
          keyterms?: string[];
          transcriptionMode?: InferenceMode;
          remoteTranscriptionType?: SelfHostedType;
          remoteTranscriptionUrl?: string;
          remoteTranscriptionModel?: string;
          managed?: {
            kind: "managed";
            provider: "azure" | "openai-compatible";
            deployment: string;
            context: ManagedEnterpriseRequestContext;
          };
        }
      ) => Promise<{
        success: boolean;
        transcription?: TranscriptionItem;
        warning?: string;
        // The transcript as the provider rewrote it (AssemblyAI Dictation).
        cleanedText?: string;
        error?: string;
        code?: string;
        messageKey?: string;
      }>;
      updateTranscriptionText: (
        id: number,
        text: string,
        rawText: string
      ) => Promise<{ success: boolean; transcription?: TranscriptionItem; error?: string }>;

      // Dictionary operations
      getDictionary: () => Promise<string[]>;
      /** Replaces the whole dictionary — omitted words are deleted. Prefer applyDictionaryChanges. */
      setDictionary: (
        words: string[],
        listsAccountId?: string | null
      ) => Promise<{ success: boolean; stale?: boolean }>;
      /** Writes the cached list only into a database that has never held one. */
      seedDictionary?: (words: string[]) => Promise<{ success: boolean; seeded: boolean }>;
      applyDictionaryChanges?: (
        changes: { add?: string[]; remove?: string[] },
        listsAccountId?: string | null
      ) => Promise<{ success: boolean; added: number; removed: number; stale?: boolean }>;
      onDictionaryUpdated?: (callback: (words: string[]) => void) => () => void;

      // Note operations
      saveNote: (
        title: string,
        content: string,
        noteType?: string,
        sourceFile?: string | null,
        audioDuration?: number | null,
        folderId?: number | null,
        spaceId?: number | null,
        transcript?: string | null,
        writeGuard?: NoteWriteGuard
      ) => Promise<{ success: boolean; note?: NoteItem }>;
      exportTranscript: (
        noteId: number,
        format: "txt" | "srt" | "json" | "md",
        /** recorderLabel names the original recorder when someone else exports the note. */
        options?: { recorderLabel?: string }
      ) => Promise<{ success: boolean; error?: string }>;
      exportDictionary: (words: string[]) => Promise<{ success: boolean; error?: string }>;
      // spaceIds: the spaces the assistant may read; an empty list reads nothing.
      semanticSearchNotes: (
        query: string,
        limit?: number,
        spaceId?: number | null,
        folderId?: number | null,
        spaceIds?: readonly number[] | null
      ) => Promise<NoteItem[]>;

      // Folder operations
      getFolders: (spaceId?: number | null) => Promise<FolderItem[]>;

      // Space operations
      getSpaces?: () => Promise<SpaceItem[]>;
      // Main resolves where new private notes go from this. A call naming an
      // account is refused (ACCOUNT_CHANGED) once another one has signed in.
      setActiveWorkspaceScope?: (
        scope: WorkspaceScope
      ) => Promise<{ success: boolean; code?: string; error?: string }>;
      // The active workspace's private space, or the named workspace's. Null
      // for an invalid id.
      getPrivateSpaceId?: (
        workspaceId?: string | null,
        expectedAuthGeneration?: number
      ) => Promise<number | null>;
      // The account's default workspace's private space (its pending row
      // while that workspace isn't known yet); the stand-in signed out.
      getDefaultPrivateSpaceId?: {
        (): Promise<number>;
        (expectedAuthGeneration: number | undefined): Promise<number | null>;
      };
      // Copy to Private: a new local note in one of the account's private
      // spaces (in the folder given, else where a new note of its type goes).
      // The source keeps its cloud identity and sharing; the copy has neither.
      // Null when the note, space or folder isn't the account's to use.
      copyNoteToSpace?: (
        noteId: number,
        targetSpaceId: number,
        folderId?: number | null
      ) => Promise<NoteItem | null>;
      // Moves a lost workspace's Private into the default's (null) or the named
      // workspace's, locally. The default's own Private never moves.
      relocatePrivateSpace?: (
        fromWorkspaceId: string,
        toWorkspaceId: string | null,
        accountId?: string | null
      ) => Promise<{
        success: boolean;
        notes?: number;
        folders?: number;
        code?: string;
        error?: string;
      }>;

      // Note files (markdown mirror)
      noteFilesSetEnabled?: (
        enabled: boolean,
        customPath?: string,
        options?: { skipRebuild?: boolean; startup?: boolean }
      ) => Promise<{ success: boolean; error?: string }>;

      // Action operations
      getActions: () => Promise<ActionItem[]>;

      // Audio file operations
      saveTempAudio: (buffer: ArrayBuffer) => Promise<{ success: boolean; path: string }>;
      deleteTempAudio: (tempPath: string) => Promise<{ success: boolean; error?: string }>;
      getFileSize?: (filePath: string) => Promise<number>;

      // URL audio download
      downloadUrlAudio: (
        url: string,
        downloadId?: string
      ) => Promise<
        | {
            success: true;
            tempPath: string;
            title: string;
            durationSeconds: number | null;
            sizeBytes: number;
          }
        | { success: false; error: string; code?: string }
      >;
      deleteTempFile: (filePath: string) => Promise<{ success: boolean; error?: string }>;

      // Note event listeners
      onNoteAdded?: (callback: (note: NoteItem) => void) => () => void;
      // noteIds: the notes the delete took with the folder (main's own delete and pulled ones).
      onFolderDeleted?: (
        callback: (payload: { id: number; noteIds?: number[] }) => void
      ) => () => void;

      // Cross-window sync events
      emitSyncEvent?: (name: string, payload?: unknown) => Promise<{ success: boolean }>;

      // Database event listeners
      onTranscriptionAdded?: (callback: (item: TranscriptionItem) => void) => () => void;
      onTranscriptionUpdated?: (callback: (item: TranscriptionItem) => void) => () => void;
      onTranscriptionDeleted?: (callback: (payload: { id: number }) => void) => () => void;
      onTranscriptionsCleared?: (callback: (payload: { cleared: number }) => void) => () => void;

      // API key management
      getOpenAIKey: () => Promise<string>;
      saveOpenAIKey: (key: string) => Promise<{ success: boolean }>;
      getAnthropicKey: () => Promise<string | null>;
      saveAnthropicKey: (key: string) => Promise<void>;
      getUiLanguage: () => Promise<string>;
      saveUiLanguage: (language: string) => Promise<{ success: boolean; language: string }>;
      setUiLanguage: (language: string) => Promise<{ success: boolean; language: string }>;
      saveAllKeysToEnv: () => Promise<{ success: boolean; path: string }>;
      syncStartupPreferences: (
        prefs: LocalServerPrefs & {
          useLocalWhisper: boolean;
          localTranscriptionProvider: LocalTranscriptionProvider;
          model?: string;
          language?: string;
          keepLocalModelLoaded: boolean;
          policySettled: boolean;
        }
      ) => Promise<void>;

      // Clipboard operations
      checkAccessibilityPermission: (silent?: boolean) => Promise<boolean>;
      promptAccessibilityPermission: () => Promise<boolean>;
      readClipboard: () => Promise<string>;
      writeClipboard: (text: string) => Promise<{ success: boolean; xwaylandOnly?: boolean }>;
      checkPasteTools: () => Promise<PasteToolsResult>;

      // Audio

      // Whisper operations (whisper.cpp)
      transcribeLocalWhisper: (audioBlob: Blob | ArrayBuffer, options?: any) => Promise<any>;
      checkWhisperInstallation: () => Promise<WhisperCheckResult>;
      downloadWhisperModel: (modelName: string) => Promise<WhisperModelResult>;
      onWhisperDownloadProgress: (
        callback: (event: any, data: WhisperDownloadProgressData) => void
      ) => () => void;
      checkModelStatus: (modelName: string) => Promise<WhisperModelResult>;
      listWhisperModels: () => Promise<WhisperModelsListResult>;
      deleteWhisperModel: (modelName: string) => Promise<WhisperModelDeleteResult>;
      deleteAllWhisperModels: () => Promise<{
        success: boolean;
        deleted_count?: number;
        freed_bytes?: number;
        freed_mb?: number;
        error?: string;
      }>;
      cancelWhisperDownload: () => Promise<{
        success: boolean;
        message?: string;
        error?: string;
      }>;

      // Whisper server lifecycle
      whisperServerStatus: () => Promise<WhisperServerStatus>;
      whisperGpuRetry: () => Promise<{ success: boolean; willRestart: boolean }>;

      // CUDA GPU acceleration
      listGpus?: () => Promise<GpuDevice[]>;
      setGpuDeviceIndex?: (
        purpose: "transcription" | "intelligence",
        uuid: string
      ) => Promise<{ success: boolean }>;
      getGpuDeviceIndex?: (purpose: "transcription" | "intelligence") => Promise<string>;
      detectGpu: () => Promise<GpuInfo>;
      getCudaWhisperStatus: () => Promise<CudaWhisperStatus>;
      downloadCudaWhisperBinary: () => Promise<{
        success: boolean;
        willRestart?: boolean;
        error?: string;
      }>;
      cancelCudaWhisperDownload: () => Promise<{ success: boolean }>;
      deleteCudaWhisperBinary: () => Promise<{ success: boolean }>;
      onCudaDownloadProgress: (
        callback: (data: {
          downloadedBytes: number;
          totalBytes: number;
          percentage: number;
        }) => void
      ) => () => void;
      onCudaFallbackNotification: (callback: () => void) => () => void;

      // Vulkan GPU acceleration (whisper on AMD/Intel GPUs)
      getVulkanWhisperStatus: () => Promise<VulkanWhisperStatus>;
      downloadVulkanWhisperBinary: () => Promise<{
        success: boolean;
        willRestart?: boolean;
        error?: string;
      }>;
      cancelVulkanWhisperDownload: () => Promise<{ success: boolean }>;
      deleteVulkanWhisperBinary: () => Promise<{ success: boolean; deletedCount?: number }>;
      onVulkanWhisperDownloadProgress: (
        callback: (data: {
          downloadedBytes: number;
          totalBytes: number;
          percentage: number;
        }) => void
      ) => () => void;
      onGpuFallbackNotification: (callback: () => void) => () => void;
      onWhisperGpuStatusChanged: (callback: () => void) => () => void;

      // One-time "GPU pack needs re-downloading" notice, taken by the window that shows it
      takeGpuPackMigrationNotice: () => Promise<{ packs: string[] } | null>;
      onGpuPackMigrationNoticeReady: (callback: () => void) => () => void;

      // Parakeet operations (NVIDIA via sherpa-onnx)
      transcribeLocalParakeet: (
        audioBlob: ArrayBuffer,
        options?: { model?: string; language?: string }
      ) => Promise<ParakeetTranscriptionResult>;

      // Local AI model management
      modelGetAll: () => Promise<LocalLLMModelStatus[]>;
      modelGetActiveDownloads: () => Promise<LocalModelDownloadStatus[]>;
      modelCheck: (modelId: string) => Promise<boolean>;
      modelDownload: (modelId: string) => Promise<{
        success: boolean;
        path?: string;
        error?: string;
        code?: string;
        details?: string;
      }>;
      listRetiredLocalModels?: (inUse: string[]) => Promise<Array<{ id: string; name: string }>>;
      deleteRetiredLocalModels?: (inUse: string[]) => Promise<{ success: boolean }>;
      modelDelete: (modelId: string) => Promise<{
        success: boolean;
        error?: string;
        code?: string;
        details?: string;
      }>;
      modelDeleteAll: () => Promise<{
        success: boolean;
        error?: string;
        code?: string;
        details?: string;
      }>;
      modelCheckRuntime: () => Promise<{
        available: boolean;
        error?: string;
        code?: string;
        details?: string;
      }>;
      modelCancelDownload: (modelId: string) => Promise<{ success: boolean; error?: string }>;
      onModelDownloadProgress: (
        callback: (event: any, data: LocalLLMDownloadProgressEvent) => void
      ) => () => void;

      // Local reasoning
      processLocalReasoning: (
        text: string,
        modelId: string,
        agentName: string | null,
        config: ReasoningConfig
      ) => Promise<{
        success: boolean;
        text?: string;
        error?: string;
        code?: string;
        details?: Record<string, unknown>;
      }>;
      checkLocalReasoningAvailable: () => Promise<boolean>;
      /** The largest context this machine can give a bundled model; drives chunked note generation. */
      getLocalContextBudget: (modelId: string) => Promise<{
        success: boolean;
        maxContextTokens?: number;
        modelName?: string;
        error?: string;
      }>;
      /** Aborts the local request tagged with this `requestId`, if it is still in flight. */
      cancelLocalReasoning: (requestId: string) => Promise<void>;

      // Anthropic reasoning
      processAnthropicReasoning: (
        text: string,
        modelId: string,
        agentName: string | null,
        config: any
      ) => Promise<{ success: boolean; text?: string } & Partial<IpcErrorFields>>;

      // Enterprise reasoning (Bedrock, Azure, Vertex)
      processEnterpriseReasoning: (
        text: string,
        modelId: string,
        agentName: string | null,
        config: any
      ) => Promise<{
        success: boolean;
        text?: string;
        error?: string;
        messageKey?: string;
        messageParams?: Record<string, string | number>;
        action?: string;
        actionKey?: string;
        copyCommand?: string;
        retryable?: boolean;
        technicalDetails?: {
          status?: number;
          exceptionType?: string;
          requestId?: string;
          underlyingError?: string;
        };
      }>;

      // llama.cpp management
      llamaCppCheck: () => Promise<{ isInstalled: boolean; version?: string }>;
      llamaCppInstall: () => Promise<{ success: boolean; error?: string }>;
      llamaCppUninstall: () => Promise<{ success: boolean; error?: string }>;

      // llama-server
      llamaServerStart: (
        modelId: string,
        requestId?: string
      ) => Promise<{ success: boolean; port?: number; error?: string; code?: string }>;
      /** Stops the llamaServerStart tagged `requestId` from waiting, and from swapping its model in. */
      llamaServerCancelStart: (requestId: string) => Promise<void>;
      llamaServerStatus: () => Promise<LlamaServerStatus>;
      llamaGpuReset: () => Promise<{ success: boolean; error?: string }>;
      detectVulkanGpu?: () => Promise<VulkanGpuResult>;
      getComputerProfile: () => Promise<ComputerProfile>;
      getLocalSetupSpace: () => Promise<LocalSetupSpace>;
      getLlamaVulkanStatus?: () => Promise<LlamaVulkanStatus>;
      downloadLlamaVulkanBinary?: () => Promise<{
        success: boolean;
        cancelled?: boolean;
        error?: string;
      }>;
      cancelLlamaVulkanDownload?: () => Promise<{ success: boolean }>;
      deleteLlamaVulkanBinary?: () => Promise<{
        success: boolean;
        deletedCount?: number;
        error?: string;
      }>;
      onLlamaVulkanDownloadProgress?: (
        callback: (data: LlamaVulkanDownloadProgress) => void
      ) => () => void;

      // Window control operations
      windowMinimize: () => Promise<void>;
      windowMaximize: () => Promise<void>;
      windowClose: () => Promise<void>;
      windowIsMaximized: () => Promise<boolean>;
      getPlatform: () => string;
      startWindowDrag: () => Promise<void>;
      stopWindowDrag: () => Promise<void>;
      startControlPanelDrag: () => Promise<void>;
      stopControlPanelDrag: () => Promise<void>;
      setMainWindowInteractivity: (interactive: boolean) => Promise<void>;
      setMainWindowInputRegion: (region: MainWindowInputRegion | null) => Promise<boolean>;
      onMainWindowVisibilityChanged: (callback: (visible: boolean) => void) => () => void;
      setNotificationInteractivity: (interactive: boolean) => Promise<void>;
      resizeMainWindow: (
        sizeKey:
          | "BASE"
          | "RECORDING"
          | "DICTATION_ERROR"
          | "DICTATION_ERROR_WITH_TRANSCRIPT"
          | "WITH_MENU"
          | "WITH_TOAST"
          | "EXPANDED"
      ) => Promise<{
        success: boolean;
        bounds?: Electron.Rectangle;
        message?: string;
        changed?: boolean;
      }>;
      resizeAssistantWindowToContent: (surfaceHeight: number) => Promise<{
        success: boolean;
        bounds?: Electron.Rectangle;
        message?: string;
        changed?: boolean;
      }>;
      resizeDictationErrorWindowToContent: (
        surfaceHeight: number
      ) => Promise<{ success: boolean; bounds?: Electron.Rectangle; message?: string }>;

      // App management
      cleanupApp: () => Promise<{ success: boolean; message: string; errors?: string[] }>;
      relaunchApp: () => Promise<void>;

      // Update operations
      checkForUpdates: () => Promise<UpdateCheckResult>;
      downloadUpdate: () => Promise<UpdateResult>;
      installUpdate: () => Promise<UpdateResult>;
      initialModelRegistrySnapshot: import("../models/registryData").RegistrySnapshot;
      getModelRegistry: () => Promise<import("../models/registryData").RegistrySnapshot>;
      onModelRegistryUpdated: (
        callback: (snapshot: import("../models/registryData").RegistrySnapshot) => void
      ) => () => void;
      getAppVersion: () => Promise<AppVersionResult>;
      getPostMigrationState: () => Promise<{ justMigrated: boolean }>;
      markBundleMigrated: () => Promise<void>;
      markBundleMigrationDismissed: () => Promise<void>;
      getUpdateStatus: () => Promise<UpdateStatusResult>;
      getUpdateInfo: () => Promise<UpdateInfoResult | null>;
      setAutoUpdatesEnabled: (enabled: boolean) => Promise<{ success: boolean }>;

      // Update event listeners
      onUpdateStatusChanged?: (callback: (status: UpdateStatusResult) => void) => () => void;
      onUpdateAvailable: (callback: (event: any, info: any) => void) => () => void;
      onUpdateNotAvailable: (callback: (event: any, info: any) => void) => () => void;
      onUpdateDownloaded: (callback: (event: any, info: any) => void) => () => void;
      onUpdateDownloadProgress: (callback: (event: any, progressObj: any) => void) => () => void;
      onUpdateError: (callback: (event: any, error: any) => void) => () => void;

      openExternal: (url: string) => Promise<{ success: boolean; error?: string }>;

      // Hotkey management
      updateHotkey: (key: string) => Promise<{ success: boolean; message: string }>;
      setHotkeyListeningMode?: (enabled: boolean) => Promise<{ success: boolean }>;
      getHotkeyModeInfo?: (hotkey?: string) => Promise<{
        isUsingGnome: boolean;
        isUsingHyprland: boolean;
        isUsingKDE: boolean;
        isUsingNativeShortcut: boolean;
        supportsPushToTalk: boolean;
        pushToTalkUnavailableReason: string | null;
        linuxInputAccessDenied?: boolean;
      }>;
      getHyprlandConfigStatus?: () => Promise<{ canWrite: boolean; path: string } | null>;

      // Wayland paste diagnostics
      getYdotoolStatus?: () => Promise<{
        isLinux: boolean;
        isWayland: boolean;
        hasYdotool: boolean;
        hasYdotoold: boolean;
        hasWtype: boolean;
        hasWlCopy: boolean;
        daemonRunning: boolean;
        hasService: boolean;
        hasUinput: boolean;
        hasUdevRule: boolean;
        hasGroup: boolean;
        isNixOS: boolean;
        isKde: boolean;
        isWlroots: boolean;
        isCosmic: boolean;
        requiresWlCopy: boolean;
      }>;

      // Globe key listener for hotkey capture (macOS only)
      onGlobeKeyPressed?: (callback: () => void) => () => void;
      onGlobeKeyReleased?: (callback: () => void) => () => void;

      // Hotkey registration events
      onHotkeyFallbackUsed?: (
        callback: (data: { original: string; fallback: string }) => void
      ) => () => void;
      onHotkeyRegistrationFailed?: (
        callback: (data: { hotkey: string; error: string; suggestions: string[] }) => void
      ) => () => void;
      onApiKeyUpdated?: (callback: (storeKey: string) => void) => () => void;
      onSettingUpdated?: (
        callback: (data: { key: string; value: unknown; persist?: boolean }) => void
      ) => () => void;
      onDictationKeyActive?: (callback: (key: string) => void) => () => void;
      onWindowsPushToTalkUnavailable?: (
        callback: (data: { reason: string; message: string; hotkey?: string | null }) => void
      ) => () => void;
      getPendingWindowsListenerBlocked?: () => Promise<{
        reason: string;
        message: string;
        hotkey: string | null;
      } | null>;
      onLinuxPttPermissionDenied?: (callback: () => void) => () => void;

      // Settings shortcut (Cmd+, / Ctrl+,)
      onShowSettings?: (callback: () => void) => () => void;
      getPendingSettingsSection?: () => Promise<string | null>;

      // Accessibility permission events (macOS)
      markMacAccessibilityFeaturesReady?: (expectedAccountScope?: ActiveAccountScope) => void;
      onAccessibilityMissing?: (callback: () => void) => () => void;
      checkAccessibilityTrusted?: () => Promise<boolean>;

      // Gemini API key management
      getGeminiKey: () => Promise<string | null>;
      saveGeminiKey: (key: string) => Promise<void>;
      proxyGeminiTranscription?: (data: {
        audioBuffer: ArrayBuffer;
        model?: string;
        language?: string;
        keyterms?: string[];
      }) => Promise<ProxyTranscriptionResult>;

      // Groq API key management
      getGroqKey: () => Promise<string | null>;
      saveGroqKey: (key: string) => Promise<void>;
      getOpenrouterKey: () => Promise<string | null>;
      saveOpenrouterKey: (key: string) => Promise<void>;

      // xAI API key management
      getXaiKey?: () => Promise<string | null>;
      saveXaiKey?: (key: string) => Promise<void>;
      proxyXaiTranscription?: (data: {
        audioBuffer: ArrayBuffer;
        language?: string;
        keyterms?: string[];
      }) => Promise<ProxyTranscriptionResult>;

      getSarvamKey: () => Promise<string | null>;
      saveSarvamKey: (key: string) => Promise<void>;
      proxySarvamTranscription: (data: {
        audioBuffer: ArrayBuffer;
        model: string;
        language?: string;
        sarvamMode?: SarvamMode;
        sarvamCaptureId?: string;
        keyterms?: string[];
      }) => Promise<ProxyTranscriptionResult>;
      // Mistral API key management
      getMistralKey: () => Promise<string | null>;
      saveMistralKey: (key: string) => Promise<void>;
      proxyMistralTranscription: (data: {
        audioBuffer: ArrayBuffer;
        model?: string;
        language?: string;
        contextBias?: string[];
      }) => Promise<ProxyTranscriptionResult>;

      // Corti credential management
      getCortiClientId?: () => Promise<string | null>;
      saveCortiClientId?: (key: string) => Promise<void>;
      getCortiClientSecret?: () => Promise<string | null>;
      saveCortiClientSecret?: (key: string) => Promise<void>;
      getCortiKey?: () => Promise<string | null>;
      saveCortiKey?: (key: string) => Promise<void>;
      proxyCortiTranscription?: (data: {
        audioBuffer: ArrayBuffer;
        language: string;
        environment: string;
        tenant: string;
      }) => Promise<ProxyTranscriptionResult>;
      getTinfoilKey?: () => Promise<string | null>;
      saveTinfoilKey?: (key: string) => Promise<void>;
      getTinfoilChatModels?: () => Promise<TinfoilCatalogModel[]>;
      proxyTinfoilTranscription?: (data: {
        audioBuffer: ArrayBuffer;
        language?: string;
        prompt?: string;
      }) => Promise<ProxyTranscriptionResult>;
      getDeepgramKey?: () => Promise<string | null>;
      saveDeepgramKey?: (key: string) => Promise<void>;
      getAssemblyAIKey?: () => Promise<string | null>;
      saveAssemblyAIKey?: (key: string) => Promise<void>;
      proxyAssemblyAiTranscription?: (data: {
        audioBuffer: ArrayBuffer;
        mimeType?: string;
        durationSeconds?: number | null;
        language?: string;
        keyterms?: string[];
      }) => Promise<ProxyTranscriptionResult & { cleanedText?: string }>;
      getElevenlabsKey?: () => Promise<string | null>;
      saveElevenlabsKey?: (key: string) => Promise<void>;
      proxyElevenlabsTranscription?: (data: {
        audioBuffer: ArrayBuffer;
        model?: string;
        language?: string;
        keyterms?: string[];
      }) => Promise<ProxyTranscriptionResult<{ acceptedKeyterms: string[] }>>;

      // Custom endpoint API keys
      getSelfHostedSttHeaders?: () => Promise<string | null>;
      saveSelfHostedSttHeaders?: (value: string) => Promise<void>;
      getCustomTranscriptionKey?: () => Promise<string | null>;
      saveCustomTranscriptionKey?: (key: string) => Promise<void>;
      getCleanupCustomKey?: () => Promise<string | null>;
      saveCleanupCustomKey?: (key: string) => Promise<void>;
      getNoteFormattingCustomKey?: () => Promise<string | null>;
      saveNoteFormattingCustomKey?: (key: string) => Promise<void>;
      getTranslationCustomKey?: () => Promise<string | null>;
      saveTranslationCustomKey?: (key: string) => Promise<void>;
      getDictationAgentCustomKey?: () => Promise<string | null>;
      saveDictationAgentCustomKey?: (key: string) => Promise<void>;
      getDictationAgentVisionCustomKey?: () => Promise<string | null>;
      saveDictationAgentVisionCustomKey?: (key: string) => Promise<void>;
      getChatAgentCustomKey?: () => Promise<string | null>;
      saveChatAgentCustomKey?: (key: string) => Promise<void>;

      // Enterprise provider key persistence
      getBedrockRegion?: () => Promise<string | null>;

      // Dictation key persistence (file-based for reliable startup)
      getDictationKey?: () => Promise<string | null>;
      getActiveDictationKey?: () => Promise<string>;
      getEffectiveDefaultHotkey?: () => Promise<string>;
      saveDictationKey?: (key: string) => Promise<void>;

      // Activation mode persistence (file-based for reliable startup)
      getActivationMode?: () => Promise<"tap" | "push">;
      saveActivationMode?: (mode: "tap" | "push") => Promise<void>;

      // Debug logging
      getLogLevel?: () => Promise<string>;
      onLogLevelChanged?: (callback: () => void) => () => void;
      log?: (entry: {
        level: string;
        message: string;
        meta?: any;
        scope?: string;
        source?: string;
      }) => Promise<void>;
      getDebugState: () => Promise<{
        enabled: boolean;
        logPath: string | null;
        logLevel: string;
      }>;
      setDebugLogging: (enabled: boolean) => Promise<{
        success: boolean;
        enabled?: boolean;
        logPath?: string | null;
        error?: string;
      }>;
      openLogsFolder: () => Promise<{ success: boolean; error?: string }>;
      getModelRegistryUpdates: () => Promise<boolean>;
      setModelRegistryUpdates: (enabled: boolean) => Promise<{ success: boolean; error?: string }>;

      // FFmpeg availability
      checkFFmpegAvailability: () => Promise<FFmpegAvailabilityResult>;
      getAudioDiagnostics: () => Promise<AudioDiagnosticsResult>;

      // System settings helpers
      requestMicrophoneAccess?: () => Promise<{ granted: boolean }>;
      checkMicrophoneAccess?: () => Promise<{ granted: boolean; status: string }>;
      getSystemDefaultMicrophone?: (options?: { refresh?: boolean; wait?: boolean }) => Promise<{
        name: string;
        nativeId?: string;
        platform: string;
        source: "system" | "unavailable";
      }>;
      openMicrophoneSettings?: () => Promise<{ success: boolean; error?: string }>;
      openSoundInputSettings?: () => Promise<{ success: boolean; error?: string }>;
      openRecordingDevicesSettings?: () => Promise<{ success: boolean; error?: string }>;
      openAccessibilitySettings?: () => Promise<{ success: boolean; error?: string }>;
      openLoginItemsSettings?: () => Promise<{ success: boolean; error?: string }>;
      getModelCacheRoot?: () => Promise<string>;
      openWhisperModelsFolder?: () => Promise<{ success: boolean; error?: string }>;

      // Windows Push-to-Talk notifications
      notifyActivationModeChanged?: (mode: "tap" | "push") => void;
      notifyHotkeyChanged?: (hotkey: string) => void;
      notifyFloatingIconAutoHideChanged?: (enabled: boolean) => void;
      onFloatingIconAutoHideChanged?: (callback: (enabled: boolean) => void) => () => void;
      notifyStartMinimizedChanged?: (enabled: boolean) => void;
      notifyPanelStartPositionChanged?: (position: string) => void;
      getMainWindowHorizontalDirection?: () => Promise<"left" | "right">;
      onMainWindowHorizontalDirectionChanged?: (
        callback: (direction: "left" | "right") => void
      ) => () => void;
      onMainWindowWillResize?: (
        callback: (resize: {
          bounds: Electron.Rectangle;
          anchor: "bottom-left" | "bottom-right" | "center";
        }) => void
      ) => () => void;

      // Auto-start at login. requiresApproval is macOS-only: SMAppService can
      // register the login item and still leave it awaiting approval in System
      // Settings, which otherwise looks like a toggle that will not stick.
      getAutoStartEnabled?: () => Promise<{ enabled: boolean; requiresApproval: boolean }>;
      setAutoStartEnabled?: (enabled: boolean) => Promise<{ success: boolean; error?: string }>;

      // Auth
      authClearSession?: () => Promise<{
        success: boolean;
        tokenState?: AuthTokenState;
        error?: string;
      }>;

      // FreeWhispr Cloud API
      cloudTranscribe?: (
        audioBuffer: ArrayBuffer,
        opts: {
          language?: string;
          prompt?: string;
          useCase?: string;
          diarization?: boolean;
          localDate?: string;
          analyticsOccurredAt?: string;
          // Why a managed-streaming user's dictation went batch (rollout metric).
          streamingFallbackReason?: string;
        } & SttDetectedLanguageFields &
          OrukeetTelemetry
      ) => Promise<
        {
          success: boolean;
          text?: string;
          warning?: string;
          clientTranscriptionId?: string;
          wordsUsed?: number;
          wordsRemaining?: number;
          limitReached?: boolean;
        } & PolicyFailureMetadata
      >;

      // Authenticated cloud API proxy (`public: true` skips the auth requirement)
      getAffiliateCandidate?: () => Promise<{
        config: { domain: string } | null;
        candidate: { link: string; clickId: string | null; saved: boolean } | null;
        generation: number;
      }>;

      // Cloud audio file transcription
      transcribeAudioFileCloud?: (
        filePath: string,
        options?: { requestId?: string; purpose?: "dictation" | "upload" }
      ) => Promise<
        {
          success: boolean;
          text?: string;
          warning?: string;
          failedChunks?: number;
          totalChunks?: number;
        } & PolicyFailureMetadata
      >;

      // BYOK audio file transcription
      getSarvamKeyGeneration: () => Promise<number>;

      // Usage limit events
      notifyLimitReached?: (data: { wordsUsed: number; limit: number }) => void;

      // Workspace invitation deep link
      onWorkspaceInvitationToken?: (callback: (token: string) => void) => () => void;

      // AssemblyAI Streaming
      assemblyAiStreamingWarmup?: (options?: { sampleRate?: number; language?: string }) => Promise<
        {
          success: boolean;
          alreadyWarm?: boolean;
        } & PolicyFailureMetadata
      >;

      // Referral stats
      getReferralStats?: () => Promise<{
        referralCode: string;
        referralLink: string;
        totalReferrals: number;
        completedReferrals: number;
        pendingReferrals: number;
        totalMonthsEarned: number;
        referrals: Array<{
          id: string;
          email: string;
          name: string;
          status: "pending" | "completed" | "rewarded";
          created_at: string;
          first_payment_at: string | null;
          words_used: number;
        }>;
      }>;

      // Agent Mode
      updateVoiceAgentHotkey?: (hotkey: string) => Promise<{ success: boolean; message?: string }>;

      // Deepgram Streaming
      deepgramStreamingWarmup?: (options?: { sampleRate?: number; language?: string }) => Promise<{
        success: boolean;
        alreadyWarm?: boolean;
        error?: string;
        code?: string;
      }>;

      // Gemini Live Streaming
      geminiStreamingWarmup?: (
        options?: DictationRealtimeSessionOptions
      ) => Promise<
        { success: boolean; alreadyWarm?: boolean; error?: string } & PolicyFailureMetadata
      >;

      // Corti streaming (BYOK)
      cortiStreamingWarmup?: (options?: {
        environment?: string;
        tenant?: string;
        language?: string;
        keyterms?: string[];
      }) => Promise<{ success: boolean } & PolicyFailureMetadata>;

      // Agent cloud streaming (event-based)
      startAgentStream?: (
        requestId: string,
        messages: Array<{ role: string; content: string | Array<unknown> }>,
        opts?: {
          systemPrompt?: string;
          tools?: Array<{ name: string; description: string; parameters: Record<string, unknown> }>;
          screenContext?: { data: string; mediaType: string };
        }
      ) => void;

      // Agent cloud tools
      agentOpenNote?: (noteId: number) => Promise<{ success: boolean; error?: string }>;

      // Google Calendar
      gcalStartOAuth?: (
        requestId?: string
      ) => Promise<{ success: boolean; email?: string; error?: string }>;

      // Contacts
      searchContacts: (query: string) => Promise<{
        success: boolean;
        contacts: Array<{ email: string; display_name: string | null }>;
      }>;

      // Meeting transcription (streaming, dual-channel)
      meetingTranscriptionPrepare?: (options: {
        enterpriseSetupMode?: ManagedEnterpriseRequestContext["setupMode"];
        enterpriseIdentity?: Pick<
          ManagedEnterpriseRequestContext,
          "accountId" | "workspaceId" | "authGeneration"
        >;
        provider?: string;
        model?: string;
        sarvamMode?: SarvamMode;
        language?: string;
      }) => Promise<{ success: boolean; alreadyPrepared?: boolean } & PolicyFailureMetadata>;

      // Speaker diarization
      downloadDiarizationModels?: () => Promise<{ success: boolean; error?: string }>;

      // Speaker name mapping
      getSpeakerMappings?: (noteId: number) => Promise<
        Array<{
          note_id: number;
          speaker_id: string;
          profile_id: number | null;
          display_name: string;
        }>
      >;

      // Dictation realtime streaming
      dictationRealtimeWarmup?: (
        options: DictationRealtimeSessionOptions
      ) => Promise<{ success: boolean } & PolicyFailureMetadata>;

      // Google Calendar event listeners
      onGcalConnectionChanged?: (callback: (data: any) => void) => () => void;

      // Microsoft Calendar
      mcalStartOAuth?: (requestId?: string) => Promise<{
        success: boolean;
        email?: string;
        tenantId?: string | null;
        error?: string;
      }>;

      // Apple Calendar (macOS EventKit)
      acalConnect?: (
        requestId?: string
      ) => Promise<{ success: boolean; reason?: string; error?: string }>;
      getWhisperVadConfig?: () => Promise<{
        success: boolean;
        config?: {
          dictationSileroEnabled: boolean;
          noteRecordingSileroEnabled: boolean;
          meetingSileroEnabled: boolean;
          threshold: number;
          minSpeechDurationMs: number;
          minSilenceDurationMs: number;
          maxSpeechDurationS: number;
          speechPadMs: number;
          samplesOverlap: number;
        };
        error?: string;
      }>;
      setWhisperVadConfig?: (config: {
        dictationSileroEnabled?: boolean;
        noteRecordingSileroEnabled?: boolean;
        meetingSileroEnabled?: boolean;
        threshold?: number;
        minSpeechDurationMs?: number;
        minSilenceDurationMs?: number;
        maxSpeechDurationS?: number;
        speechPadMs?: number;
        samplesOverlap?: number;
      }) => Promise<{ success: boolean; config?: Record<string, unknown>; error?: string }>;
      // Resolves with nothing once started, or with why it could not start.
      startManualMeeting?: () => Promise<{ success: false; code?: string; error: string } | void>;
      onPreviewText?: (callback: (text: string) => void) => () => void;
      onPreviewAppend?: (callback: (text: string) => void) => () => void;
      onPreviewHold?: (callback: (payload: { showCleanup: boolean }) => void) => () => void;
      onPreviewResult?: (callback: (payload: { text: string }) => void) => () => void;
      onPreviewHide?: (callback: () => void) => () => void;
      startDictationPreview?: (opts: {
        provider: string;
        model: string;
        language?: string;
        display?: boolean;
      }) => Promise<{ success: boolean; error?: string; code?: string }>;
      stopDictationPreview?: (opts?: { showCleanup?: boolean; flushed?: boolean }) => Promise<{
        success: boolean;
        streamed?: boolean;
        text?: string;
        error?: string;
        code?: string;
      }>;
      dismissDictationPreview?: () => Promise<{ success: boolean }>;
      updateDictationPreview?: (text: string) => Promise<{ success: boolean }>;
      completeDictationPreview?: (payload: { text?: string }) => Promise<{ success: boolean }>;
      hideDictationPreview?: () => Promise<{ success: boolean }>;
      sendDictationPreviewAudio?: (data: ArrayBuffer) => void;

      // Sync operations
      // A sync pass's upload queue: team rows (and rows that left a team), plus
      // shared private notes for "syncable". An omitted scope includes personal Backup.
      getPendingNotes?: (scope?: "private" | "team" | "syncable" | null) => Promise<NoteItem[]>;
      // A pulled delete passes the copy it decided from: a row written since
      // stays (code "note_changed") for the pull to decide again.
      hardDeleteNote?: (
        id: number,
        expectedAuthGeneration?: number,
        options?: { expected?: NoteDeleteExpectation }
      ) => Promise<
        { success: boolean; id: number; code?: "note_changed"; error?: string } | StaleSyncWrite
      >;

      // An omitted scope includes personal folders for consented Backup.
      getPendingFolders?: (scope?: "private" | "team" | null) => Promise<FolderItem[]>;
      // The active account's folder bound to that cloud folder, under any key.
      getFolderByCloudId?: (cloudId: string) => Promise<FolderItem | null>;
      // Given an auth generation (a pull pinned to a sign-in), refused once
      // that sign-in is replaced. Options as for upsertNoteFromCloud.
      upsertFolderFromCloud?: (
        cloudFolder: Record<string, unknown>,
        localSpaceId?: number | null,
        expectedAuthGeneration?: number,
        options?: CloudRowWriteOptions
      ) => Promise<FolderItem | StaleSyncWrite>;
      // A new client identity and no cloud link: the folder's cloud row is
      // left to whoever still has it.
      forkFolderIdentity?: (id: number) => Promise<{ success: boolean }>;
      hardDeleteDictionary?: (
        id: number,
        expectedAuthGeneration: number
      ) => Promise<{ success: boolean; id: number } | StaleSyncWrite>;
      broadcastDictionaryUpdated?: () => Promise<{ success: boolean }>;
      /**
       * Live personal words matching `words` case-insensitively, in their stored
       * spelling. `accountId` is null on an unattributed row, whose cloud id may
       * be another account's.
       */
      getDictionaryEntriesByWords?: (
        words: string[]
      ) => Promise<Array<{ word: string; cloudId: string | null; accountId: string | null }>>;

      /**
       * Escape hatch for dormant call sites of removed feature channels
       * (parakeet, snippets, calendar, bedrock/azure/vertex, cloud agent,
       * account scope). The preload defines none of them; every such call
       * is optional-chained and unreachable from the UI. Do not add new
       * code through this index signature.
       */
      [removedChannel: string]: any;

      // --- Removed surfaces kept as optional no-ops ---------------------------
      // These calls survive only in dormant branches (parakeet/sherpa,
      // managed/enterprise inference, cloud agent, snippets, account scope).
      // Their IPC channels are gone, so the preload never defines them and every
      // call site must use optional chaining.
      listParakeetModels?: () => Promise<{ success?: boolean; models: any[] }>;
      checkParakeetInstallation?: () => Promise<any>;
      downloadParakeetModel?: (...args: any[]) => any;
      deleteParakeetModel?: (...args: any[]) => any;
      cancelParakeetDownload?: (...args: any[]) => any;
      onParakeetDownloadProgress?: (...args: any[]) => () => void;
      getSnippets?: (...args: any[]) => any;
      setSnippets?: (...args: any[]) => any;
      onSnippetsUpdated?: (...args: any[]) => () => void;
      setSharedDictionaryHints?: (...args: any[]) => any;
      onActiveAccountScopeChanged?: (...args: any[]) => () => void;
      enterpriseStreamStart?: (...args: any[]) => any;
      onEnterpriseStreamPart?: (...args: any[]) => () => void;
      enterpriseStreamCancel?: (...args: any[]) => any;
      cancelCloudReason?: (...args: any[]) => any;
      cancelEnterpriseReasoning?: (...args: any[]) => any;
      onAgentStreamChunk?: (...args: any[]) => () => void;
      onAgentStreamError?: (...args: any[]) => () => void;
      onAgentStreamEnd?: (...args: any[]) => () => void;
      cancelAgentStream?: (...args: any[]) => any;
      saveBedrockRegion?: (...args: any[]) => any;
      saveBedrockProfile?: (...args: any[]) => any;
      saveAzureEndpoint?: (...args: any[]) => any;
      saveAzureDeployment?: (...args: any[]) => any;
    };

    api?: {
      sendDebugLog: (message: string) => void;
    };
  }
}
