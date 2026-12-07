export interface Page<T> {
  count: number;
  results: T[];
  current_page: number;
  total_pages: number;
  page_size: number;
  items_on_page: number;
}

export type ResumeSource = 'work_ua' | 'robota_ua' | 'manual';

export type ResumeListSource = 'work_ua' | 'robota_ua';

export interface ResumeCityCount {
  residence_city: string | null;
  new_count: number;
}

export interface ResumeSourceCount {
  source: ResumeListSource;
  new_count: number;
  cities: ResumeCityCount[];
}

export interface ResumeNewCounts {
  as_of: string;
  sources: ResumeSourceCount[];
}

export const RESUME_STATUS_CODES = [
  'new',
  'viewed',
  'no_answer',
  'callback',
  'call',
  'considering',
  'waiting',
  'interview',
  'no_show',
  'rescheduled',
  'polygraph',
  'screening',
  'approved',
  'reserve',
  'offer',
  'hired',
  'internship',
  'working',
  'rejected',
  'declined',
  'dismissed',
  'archived',
] as const;

export type ResumeStatus = (typeof RESUME_STATUS_CODES)[number];

export interface ClientResume {
  id: number;
  source: ResumeSource;
  external_id: string;
  full_name: string | null;
  job_title: string | null;
  age: number | null;
  photo_url: string | null;
  phone: string | null;
  residence_city: string | null;
  work_locations: string | null;
  work_experience: string | null;
  education: string | null;
  is_trash: boolean;
  created_at: string;
  filled_at: string | null;
  bumped_at: string | null;
  claimed_at: string | null;
  accepted_at: string | null;
  visible_at: string;
}

export interface ResumeRead {
  id: number;
  source: ResumeSource;
  external_id: string;
  full_name: string | null;
  job_title: string | null;
  age: number | null;
  photo_url: string | null;
  phone: string | null;
  residence_city: string | null;
  work_locations: string | null;
  work_experience: string | null;
  education: string | null;
  is_trash: boolean;
  created_at: string;
  filled_at: string | null;
  bumped_at: string | null;
  claimed_at: string | null;
  accepted_at: string | null;
}
