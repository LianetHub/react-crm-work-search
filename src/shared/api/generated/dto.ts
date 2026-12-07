// Generated from docs/api/redoc.html; do not edit.
// SHA256: c8e1fe9446d87482eb239821aa9514a3ab94ba9fa457b69f2dc43fa7099a58b6
export type AdminAuditLog = {
  "id": number;
  "occurred_at": string;
  "user": AdminAuditLogUser;
  "event": string;
  "object_type": string;
  "object_id": number;
  "request_id": string;
  "body": unknown;
};
export type AdminAuditLogDetailError = {
  "detail": string;
};
export type AdminAuditLogUser = {
  "id": number;
  "username": string;
};
export type CityNotFound = {
  "detail": string;
};
export type CityRead = {
  "id": number;
  "name": string;
  "work_ua_id": string;
  "work_ua_age_from": number | null;
  "work_ua_age_to": number | null;
  "work_ua_enabled": boolean;
  "robota_ua_id": string;
  "robota_ua_age_from": number | null;
  "robota_ua_age_to": number | null;
  "robota_ua_enabled": boolean;
  "work_ua_processed_at": string | null;
  "robota_ua_processed_at": string | null;
};
export type CityWrite = {
  "name": string;
  "work_ua_id"?: string;
  "work_ua_age_from"?: number | null;
  "work_ua_age_to"?: number | null;
  "work_ua_enabled"?: boolean;
  "robota_ua_id"?: string;
  "robota_ua_age_from"?: number | null;
  "robota_ua_age_to"?: number | null;
  "robota_ua_enabled"?: boolean;
};
export type ClientResumeRead = {
  "id": number;
  "source": Source373Enum;
  "external_id": string;
  "full_name": string | null;
  "job_title": string | null;
  "age": number | null;
  "photo_url": string | null;
  "phone": string | null;
  "residence_city": string | null;
  "work_locations": string | null;
  "work_experience": string | null;
  "education": string | null;
  "is_trash": boolean;
  "created_at": string;
  "filled_at": string | null;
  "bumped_at": string | null;
  "claimed_at": string | null;
  "accepted_at": string | null;
  "visible_at": string;
};
export type ImportedResumeConflict = {
  "detail": string;
};
export type ImportedResumeNotFound = {
  "detail": string;
};
export type ImportedResumeSourceError = {
  "detail": string;
};
export type Login = {
  "username": string;
  "password": string;
};
export type NullEnum = null;
export type PaginatedAdminAuditLogList = {
  "count": number;
  "next"?: string | null;
  "previous"?: string | null;
  "results": Array<AdminAuditLog>;
  "total_pages": number;
  "current_page": number;
  "page_size": number;
  "items_on_page": number;
};
export type PaginatedCityReadList = {
  "count": number;
  "next"?: string | null;
  "previous"?: string | null;
  "results": Array<CityRead>;
  "total_pages": number;
  "current_page": number;
  "page_size": number;
  "items_on_page": number;
};
export type PaginatedClientResumeReadList = {
  "count": number;
  "next"?: string | null;
  "previous"?: string | null;
  "results": Array<ClientResumeRead>;
  "total_pages": number;
  "current_page": number;
  "page_size": number;
  "items_on_page": number;
};
export type PaginatedResumeReadList = {
  "count": number;
  "next"?: string | null;
  "previous"?: string | null;
  "results": Array<ResumeRead>;
  "total_pages": number;
  "current_page": number;
  "page_size": number;
  "items_on_page": number;
};
export type PatchedCityWrite = {
  "name"?: string;
  "work_ua_id"?: string;
  "work_ua_age_from"?: number | null;
  "work_ua_age_to"?: number | null;
  "work_ua_enabled"?: boolean;
  "robota_ua_id"?: string;
  "robota_ua_age_from"?: number | null;
  "robota_ua_age_to"?: number | null;
  "robota_ua_enabled"?: boolean;
};
export type PatchedResumeNote = {
  "comment"?: string;
};
export type PatchedResumeStatus = {
  "status"?: StatusEnum | NullEnum | null;
};
export type ResumeApprove = {
  "phone": string;
};
export type ResumeCityCount = {
  "residence_city": string | null;
  "new_count": number;
};
export type ResumeCountsAck = {
  "source": Source45dEnum;
  "as_of": string;
};
export type ResumeCountsCheckpoint = {
  "source": Source45dEnum;
  "seen_through_at": string;
};
export type ResumeCreate = {
  "source": Source49cEnum;
  "full_name": string;
  "job_title": string;
  "phone": string;
  "age"?: number | null;
  "residence_city"?: string | null;
  "work_locations"?: string | null;
  "work_experience"?: string | null;
  "education"?: string | null;
};
export type ResumeImport = {
  "source": Source49cEnum;
  "external_id": string;
  "phone": string;
};
export type ResumeNewCounts = {
  "as_of": string;
  "sources": Array<ResumeSourceCount>;
};
export type ResumeNotFound = {
  "detail": string;
};
export type ResumeNote = {
  "comment": string;
};
export type ResumeNoteDetail = {
  "detail": string;
};
export type ResumeNoteValidationErrors = {
  "comment": Array<string>;
};
export type ResumePageNotFound = {
  "detail": string;
};
export type ResumePurgeResult = {
  "source": Array<Source49cEnum>;
  "created_from": string | null;
  "created_until": string;
  "deleted": number;
};
export type ResumeRead = {
  "id": number;
  "source": Source373Enum;
  "external_id": string;
  "full_name": string | null;
  "job_title": string | null;
  "age": number | null;
  "photo_url": string | null;
  "phone": string | null;
  "residence_city": string | null;
  "work_locations": string | null;
  "work_experience": string | null;
  "education": string | null;
  "is_trash": boolean;
  "created_at": string;
  "filled_at": string | null;
  "bumped_at": string | null;
  "claimed_at": string | null;
  "accepted_at": string | null;
};
export type ResumeRejectConflict = {
  "detail": string;
};
export type ResumeSourceCount = {
  "source": Source45dEnum;
  "new_count": number;
  "cities": Array<ResumeCityCount>;
};
export type ResumeStatistics = {
  "source": ResumeStatisticsSourceEnum;
  "start_at": string;
  "end_at": string;
  "manually_approved": number;
  "automatically_approved": number;
  "pending_approval": number;
  "total_approved": number;
};
export type ResumeStatisticsSourceEnum = "all" | "work_ua" | "robota_ua";
export type ResumeStatus = {
  "status": StatusEnum | NullEnum | null;
};
export type ResumeStatusValidationErrors = {
  "status": Array<string>;
};
export type ResumeTrashConflict = {
  "detail": string;
};
export type Source373Enum = "work_ua" | "robota_ua" | "manual";
export type Source45dEnum = "work_ua" | "robota_ua";
export type Source49cEnum = "work_ua" | "robota_ua";
export type StatusEnum = "new" | "viewed" | "no_answer" | "callback" | "call" | "considering" | "waiting" | "interview" | "no_show" | "rescheduled" | "polygraph" | "screening" | "approved" | "reserve" | "offer" | "hired" | "internship" | "working" | "rejected" | "declined" | "dismissed" | "archived";
export type TokenRefresh = {
  "access": string;
  "refresh": string;
};
export type TokenVerify = {
  "token": string;
};
