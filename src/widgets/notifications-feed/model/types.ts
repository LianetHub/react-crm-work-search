export interface NotificationRowView {
    id: string;
    title: string;
    source: string;
    time: string;
    action: string;
}

export interface NotificationGroupView {
    label: string;
    rows: NotificationRowView[];
}

export type NotificationViewState =
    | 'ready'
    | 'loading'
    | 'empty'
    | 'read'
    | 'unavailable'
    | 'error';

export interface NotificationsViewProps {
    notices?: {
        key: string;
        text: string;
        action: string;
        onOpen: () => void;
        pending?: boolean;
    }[];
    page?: number;
    pageCount?: number;
    onPage?: (page: number) => void;
    state: NotificationViewState;
    unread: boolean;
    count: number | undefined;
    groups: NotificationGroupView[];
    onTab: (unread: boolean) => void;
    onReadAll: () => void;
    onOpen: (id: string) => void;
    onRetry: () => void;
    onCandidates: () => void;
    pending?: boolean;
    feedback?: string;
    issue?: string;
}
