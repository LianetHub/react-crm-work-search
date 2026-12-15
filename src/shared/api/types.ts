import type { StatusEnum } from './generated/dto';

export const RESUME_STATUS_CODES = [
    'new',
    'no_answer',
    'callback',
    'interview',
    'rejected',
    'blacklist',
    'wrong_number',
    'not_relevant',
] as const satisfies readonly StatusEnum[];

export type ResumeStatus = StatusEnum;
