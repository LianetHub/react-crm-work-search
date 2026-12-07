// Generated; see extract-openapi.mjs.
import type { Schema } from "../schema.ts";

export const schemas: Record<string, Schema> = {
  AdminAuditLog: {
    type: "object",
    required: [
      "body",
      "event",
      "id",
      "object_id",
      "object_type",
      "occurred_at",
      "request_id",
      "user",
    ],
    properties: {
      id: {
        type: "integer",
      },
      occurred_at: {
        type: "string",
      },
      user: {
        allOf: [
          {
            $ref: "#/components/schemas/AdminAuditLogUser",
          },
        ],
      },
      event: {
        type: "string",
      },
      object_type: {
        type: "string",
      },
      object_id: {
        type: "integer",
      },
      request_id: {
        type: "string",
      },
      body: {},
    },
  },
  AdminAuditLogDetailError: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  AdminAuditLogUser: {
    type: "object",
    required: [
      "id",
      "username",
    ],
    properties: {
      id: {
        type: "integer",
      },
      username: {
        type: "string",
      },
    },
  },
  CityNotFound: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  CityRead: {
    type: "object",
    required: [
      "id",
      "name",
      "robota_ua_age_from",
      "robota_ua_age_to",
      "robota_ua_enabled",
      "robota_ua_id",
      "robota_ua_processed_at",
      "work_ua_age_from",
      "work_ua_age_to",
      "work_ua_enabled",
      "work_ua_id",
      "work_ua_processed_at",
    ],
    properties: {
      id: {
        type: "integer",
      },
      name: {
        type: "string",
      },
      work_ua_id: {
        type: "string",
      },
      work_ua_age_from: {
        type: "integer",
        nullable: true,
      },
      work_ua_age_to: {
        type: "integer",
        nullable: true,
      },
      work_ua_enabled: {
        type: "boolean",
      },
      robota_ua_id: {
        type: "string",
      },
      robota_ua_age_from: {
        type: "integer",
        nullable: true,
      },
      robota_ua_age_to: {
        type: "integer",
        nullable: true,
      },
      robota_ua_enabled: {
        type: "boolean",
      },
      work_ua_processed_at: {
        type: "string",
        nullable: true,
      },
      robota_ua_processed_at: {
        type: "string",
        nullable: true,
      },
    },
  },
  CityWrite: {
    type: "object",
    required: [
      "name",
    ],
    properties: {
      name: {
        type: "string",
        maxLength: 255,
      },
      work_ua_id: {
        type: "string",
        maxLength: 255,
      },
      work_ua_age_from: {
        type: "integer",
        nullable: true,
        minimum: 14,
        maximum: 65,
      },
      work_ua_age_to: {
        type: "integer",
        nullable: true,
        minimum: 29,
        maximum: 65,
      },
      work_ua_enabled: {
        type: "boolean",
      },
      robota_ua_id: {
        type: "string",
        maxLength: 255,
      },
      robota_ua_age_from: {
        type: "integer",
        nullable: true,
        minimum: 14,
        maximum: 65,
      },
      robota_ua_age_to: {
        type: "integer",
        nullable: true,
        minimum: 29,
        maximum: 65,
      },
      robota_ua_enabled: {
        type: "boolean",
      },
    },
  },
  ClientResumeRead: {
    type: "object",
    required: [
      "accepted_at",
      "age",
      "bumped_at",
      "claimed_at",
      "created_at",
      "education",
      "external_id",
      "filled_at",
      "full_name",
      "id",
      "is_trash",
      "job_title",
      "phone",
      "photo_url",
      "residence_city",
      "source",
      "visible_at",
      "work_experience",
      "work_locations",
    ],
    properties: {
      id: {
        type: "integer",
      },
      source: {
        allOf: [
          {
            $ref: "#/components/schemas/Source373Enum",
          },
        ],
      },
      external_id: {
        type: "string",
      },
      full_name: {
        type: "string",
        nullable: true,
      },
      job_title: {
        type: "string",
        nullable: true,
      },
      age: {
        type: "integer",
        nullable: true,
      },
      photo_url: {
        type: "string",
        nullable: true,
      },
      phone: {
        type: "string",
        nullable: true,
      },
      residence_city: {
        type: "string",
        nullable: true,
      },
      work_locations: {
        type: "string",
        nullable: true,
      },
      work_experience: {
        type: "string",
        nullable: true,
      },
      education: {
        type: "string",
        nullable: true,
      },
      is_trash: {
        type: "boolean",
      },
      created_at: {
        type: "string",
      },
      filled_at: {
        type: "string",
        nullable: true,
      },
      bumped_at: {
        type: "string",
        nullable: true,
      },
      claimed_at: {
        type: "string",
        nullable: true,
      },
      accepted_at: {
        type: "string",
        nullable: true,
      },
      visible_at: {
        type: "string",
      },
    },
  },
  ImportedResumeConflict: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  ImportedResumeNotFound: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  ImportedResumeSourceError: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  Login: {
    type: "object",
    required: [
      "password",
      "username",
    ],
    properties: {
      username: {
        type: "string",
      },
      password: {
        type: "string",
      },
    },
  },
  NullEnum: {
    enum: [
      null,
    ],
  },
  PaginatedAdminAuditLogList: {
    type: "object",
    required: [
      "count",
      "results",
      "total_pages",
      "current_page",
      "page_size",
      "items_on_page",
    ],
    properties: {
      count: {
        type: "integer",
      },
      next: {
        type: "string",
        nullable: true,
      },
      previous: {
        type: "string",
        nullable: true,
      },
      results: {
        type: "array",
        items: {
          $ref: "#/components/schemas/AdminAuditLog",
        },
      },
      total_pages: {
        type: "integer",
      },
      current_page: {
        type: "integer",
      },
      page_size: {
        type: "integer",
      },
      items_on_page: {
        type: "integer",
      },
    },
  },
  PaginatedCityReadList: {
    type: "object",
    required: [
      "count",
      "results",
      "total_pages",
      "current_page",
      "page_size",
      "items_on_page",
    ],
    properties: {
      count: {
        type: "integer",
      },
      next: {
        type: "string",
        nullable: true,
      },
      previous: {
        type: "string",
        nullable: true,
      },
      results: {
        type: "array",
        items: {
          $ref: "#/components/schemas/CityRead",
        },
      },
      total_pages: {
        type: "integer",
      },
      current_page: {
        type: "integer",
      },
      page_size: {
        type: "integer",
      },
      items_on_page: {
        type: "integer",
      },
    },
  },
  PaginatedClientResumeReadList: {
    type: "object",
    required: [
      "count",
      "results",
      "total_pages",
      "current_page",
      "page_size",
      "items_on_page",
    ],
    properties: {
      count: {
        type: "integer",
      },
      next: {
        type: "string",
        nullable: true,
      },
      previous: {
        type: "string",
        nullable: true,
      },
      results: {
        type: "array",
        items: {
          $ref: "#/components/schemas/ClientResumeRead",
        },
      },
      total_pages: {
        type: "integer",
      },
      current_page: {
        type: "integer",
      },
      page_size: {
        type: "integer",
      },
      items_on_page: {
        type: "integer",
      },
    },
  },
  PaginatedResumeReadList: {
    type: "object",
    required: [
      "count",
      "results",
      "total_pages",
      "current_page",
      "page_size",
      "items_on_page",
    ],
    properties: {
      count: {
        type: "integer",
      },
      next: {
        type: "string",
        nullable: true,
      },
      previous: {
        type: "string",
        nullable: true,
      },
      results: {
        type: "array",
        items: {
          $ref: "#/components/schemas/ResumeRead",
        },
      },
      total_pages: {
        type: "integer",
      },
      current_page: {
        type: "integer",
      },
      page_size: {
        type: "integer",
      },
      items_on_page: {
        type: "integer",
      },
    },
  },
  PatchedCityWrite: {
    type: "object",
    properties: {
      name: {
        type: "string",
        maxLength: 255,
      },
      work_ua_id: {
        type: "string",
        maxLength: 255,
      },
      work_ua_age_from: {
        type: "integer",
        nullable: true,
        minimum: 14,
        maximum: 65,
      },
      work_ua_age_to: {
        type: "integer",
        nullable: true,
        minimum: 29,
        maximum: 65,
      },
      work_ua_enabled: {
        type: "boolean",
      },
      robota_ua_id: {
        type: "string",
        maxLength: 255,
      },
      robota_ua_age_from: {
        type: "integer",
        nullable: true,
        minimum: 14,
        maximum: 65,
      },
      robota_ua_age_to: {
        type: "integer",
        nullable: true,
        minimum: 29,
        maximum: 65,
      },
      robota_ua_enabled: {
        type: "boolean",
      },
    },
  },
  PatchedResumeNote: {
    type: "object",
    properties: {
      comment: {
        type: "string",
      },
    },
  },
  PatchedResumeStatus: {
    type: "object",
    properties: {
      status: {
        nullable: true,
        oneOf: [
          {
            $ref: "#/components/schemas/StatusEnum",
          },
          {
            $ref: "#/components/schemas/NullEnum",
          },
        ],
      },
    },
  },
  ResumeApprove: {
    type: "object",
    required: [
      "phone",
    ],
    properties: {
      phone: {
        type: "string",
        maxLength: 32,
        pattern: "^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$",
      },
    },
  },
  ResumeCityCount: {
    type: "object",
    required: [
      "new_count",
      "residence_city",
    ],
    properties: {
      residence_city: {
        type: "string",
        nullable: true,
      },
      new_count: {
        type: "integer",
      },
    },
  },
  ResumeCountsAck: {
    type: "object",
    required: [
      "as_of",
      "source",
    ],
    properties: {
      source: {
        $ref: "#/components/schemas/Source45dEnum",
      },
      as_of: {
        type: "string",
      },
    },
  },
  ResumeCountsCheckpoint: {
    type: "object",
    required: [
      "seen_through_at",
      "source",
    ],
    properties: {
      source: {
        $ref: "#/components/schemas/Source45dEnum",
      },
      seen_through_at: {
        type: "string",
      },
    },
  },
  ResumeCreate: {
    type: "object",
    required: [
      "full_name",
      "job_title",
      "phone",
      "source",
    ],
    properties: {
      source: {
        $ref: "#/components/schemas/Source49cEnum",
      },
      full_name: {
        type: "string",
      },
      job_title: {
        type: "string",
      },
      phone: {
        type: "string",
        maxLength: 32,
        pattern: "^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$",
      },
      age: {
        type: "integer",
        nullable: true,
        minimum: 0,
        maximum: 2147483647,
      },
      residence_city: {
        type: "string",
        nullable: true,
      },
      work_locations: {
        type: "string",
        nullable: true,
      },
      work_experience: {
        type: "string",
        nullable: true,
      },
      education: {
        type: "string",
        nullable: true,
      },
    },
  },
  ResumeImport: {
    type: "object",
    required: [
      "external_id",
      "phone",
      "source",
    ],
    properties: {
      source: {
        $ref: "#/components/schemas/Source49cEnum",
      },
      external_id: {
        type: "string",
      },
      phone: {
        type: "string",
        maxLength: 32,
        pattern: "^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$",
      },
    },
  },
  ResumeNewCounts: {
    type: "object",
    required: [
      "as_of",
      "sources",
    ],
    properties: {
      as_of: {
        type: "string",
      },
      sources: {
        type: "array",
        items: {
          $ref: "#/components/schemas/ResumeSourceCount",
        },
      },
    },
  },
  ResumeNotFound: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  ResumeNote: {
    type: "object",
    required: [
      "comment",
    ],
    properties: {
      comment: {
        type: "string",
      },
    },
  },
  ResumeNoteDetail: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  ResumeNoteValidationErrors: {
    type: "object",
    required: [
      "comment",
    ],
    properties: {
      comment: {
        type: "array",
        items: {
          type: "string",
        },
      },
    },
  },
  ResumePageNotFound: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  ResumePurgeResult: {
    type: "object",
    required: [
      "created_from",
      "created_until",
      "deleted",
      "source",
    ],
    properties: {
      source: {
        type: "array",
        items: {
          $ref: "#/components/schemas/Source49cEnum",
        },
      },
      created_from: {
        type: "string",
        nullable: true,
      },
      created_until: {
        type: "string",
      },
      deleted: {
        type: "integer",
        minimum: 0,
      },
    },
  },
  ResumeRead: {
    type: "object",
    required: [
      "accepted_at",
      "age",
      "bumped_at",
      "claimed_at",
      "created_at",
      "education",
      "external_id",
      "filled_at",
      "full_name",
      "id",
      "is_trash",
      "job_title",
      "phone",
      "photo_url",
      "residence_city",
      "source",
      "work_experience",
      "work_locations",
    ],
    properties: {
      id: {
        type: "integer",
      },
      source: {
        allOf: [
          {
            $ref: "#/components/schemas/Source373Enum",
          },
        ],
      },
      external_id: {
        type: "string",
      },
      full_name: {
        type: "string",
        nullable: true,
      },
      job_title: {
        type: "string",
        nullable: true,
      },
      age: {
        type: "integer",
        nullable: true,
      },
      photo_url: {
        type: "string",
        nullable: true,
      },
      phone: {
        type: "string",
        nullable: true,
      },
      residence_city: {
        type: "string",
        nullable: true,
      },
      work_locations: {
        type: "string",
        nullable: true,
      },
      work_experience: {
        type: "string",
        nullable: true,
      },
      education: {
        type: "string",
        nullable: true,
      },
      is_trash: {
        type: "boolean",
      },
      created_at: {
        type: "string",
      },
      filled_at: {
        type: "string",
        nullable: true,
      },
      bumped_at: {
        type: "string",
        nullable: true,
      },
      claimed_at: {
        type: "string",
        nullable: true,
      },
      accepted_at: {
        type: "string",
        nullable: true,
      },
    },
  },
  ResumeRejectConflict: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  ResumeSourceCount: {
    type: "object",
    required: [
      "cities",
      "new_count",
      "source",
    ],
    properties: {
      source: {
        $ref: "#/components/schemas/Source45dEnum",
      },
      new_count: {
        type: "integer",
      },
      cities: {
        type: "array",
        items: {
          $ref: "#/components/schemas/ResumeCityCount",
        },
      },
    },
  },
  ResumeStatistics: {
    type: "object",
    required: [
      "automatically_approved",
      "end_at",
      "manually_approved",
      "pending_approval",
      "source",
      "start_at",
      "total_approved",
    ],
    properties: {
      source: {
        $ref: "#/components/schemas/ResumeStatisticsSourceEnum",
      },
      start_at: {
        type: "string",
      },
      end_at: {
        type: "string",
      },
      manually_approved: {
        type: "integer",
        minimum: 0,
      },
      automatically_approved: {
        type: "integer",
        minimum: 0,
      },
      pending_approval: {
        type: "integer",
        minimum: 0,
      },
      total_approved: {
        type: "integer",
        minimum: 0,
      },
    },
  },
  ResumeStatisticsSourceEnum: {
    type: "string",
    enum: [
      "all",
      "work_ua",
      "robota_ua",
    ],
  },
  ResumeStatus: {
    type: "object",
    required: [
      "status",
    ],
    properties: {
      status: {
        nullable: true,
        oneOf: [
          {
            $ref: "#/components/schemas/StatusEnum",
          },
          {
            $ref: "#/components/schemas/NullEnum",
          },
        ],
      },
    },
  },
  ResumeStatusValidationErrors: {
    type: "object",
    required: [
      "status",
    ],
    properties: {
      status: {
        type: "array",
        items: {
          type: "string",
        },
      },
    },
  },
  ResumeTrashConflict: {
    type: "object",
    required: [
      "detail",
    ],
    properties: {
      detail: {
        type: "string",
      },
    },
  },
  Source373Enum: {
    type: "string",
    enum: [
      "work_ua",
      "robota_ua",
      "manual",
    ],
  },
  Source45dEnum: {
    type: "string",
    enum: [
      "work_ua",
      "robota_ua",
    ],
  },
  Source49cEnum: {
    type: "string",
    enum: [
      "work_ua",
      "robota_ua",
    ],
  },
  StatusEnum: {
    type: "string",
    enum: [
      "new",
      "viewed",
      "no_answer",
      "callback",
      "call",
      "considering",
      "waiting",
      "interview",
      "no_show",
      "rescheduled",
      "polygraph",
      "screening",
      "approved",
      "reserve",
      "offer",
      "hired",
      "internship",
      "working",
      "rejected",
      "declined",
      "dismissed",
      "archived",
    ],
  },
  TokenRefresh: {
    type: "object",
    required: [
      "access",
      "refresh",
    ],
    properties: {
      access: {
        type: "string",
      },
      refresh: {
        type: "string",
      },
    },
  },
  TokenVerify: {
    type: "object",
    required: [
      "token",
    ],
    properties: {
      token: {
        type: "string",
      },
    },
  },
};
