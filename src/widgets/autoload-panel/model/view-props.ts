import type { City, CityInput, Source } from '@/shared/api/contracts';
import { type CityDraft, type SourceDraft } from '@/features/autoload';
import type { AutoloadState } from '../model';

export interface AutoloadViewProps {
    regions?: boolean;
    source: Source;
    onSource: (source: Source) => void;
    state: AutoloadState;
    cities: City[];
    hasCities?: boolean;
    dirty: boolean;
    drafts: Record<number, CityDraft>;
    query: string;
    addOpen?: boolean;
    message?: string;
    errors?: Record<string, string>;
    onQuery: (q: string) => void;
    onOpenAdd: () => void;
    onCloseAdd: () => void;
    onSubmitAdd: (input: CityInput) => void;
    onChange: (id: number, source: Source, patch: Partial<SourceDraft>) => void;
    onSave: () => void;
    onReset: () => void;
    onRetry: () => void;
}
