import type { StatusEnum } from './generated/dto';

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
    'blacklist',
    'wrong_number',
    'not_relevant',
    'dismissed',
    'archived',
] as const satisfies readonly StatusEnum[];

export type ResumeStatus = StatusEnum;
