import type { City, CityInput, Source } from '@/shared/api/contracts';
import { type CityDraft, type SourceDraft } from '@/features/autoload';
import type { AutoloadState } from '../model';

export interface AutoloadViewProps {
    source: Source;
    onSource: (source: Source) => void;
    state: AutoloadState;
    cities: City[];
    hiddenIds: ReadonlySet<number>;
    onHiddenChange: (id: number, hidden: boolean) => void;
    visibility: string;
    onVisibility: (value: string) => void;
    hasCities?: boolean;
    dirty: boolean;
    drafts: Record<number, CityDraft>;
    query: string;
    addOpen?: boolean;
    nationwide: boolean;
    remoteCity?: City;
    message?: string;
    errors?: Record<string, string>;
    onQuery: (q: string) => void;
    onOpenAdd: (nationwide?: boolean) => void;
    onCloseAdd: () => void;
    onSubmitAdd: (input: CityInput) => void;
    onChange: (id: number, source: Source, patch: Partial<SourceDraft>) => void;
    onSave: () => void;
    onReset: () => void;
    onRetry: () => void;
}
