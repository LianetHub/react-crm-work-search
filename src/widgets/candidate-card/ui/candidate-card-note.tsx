import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { FloppyDiskIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { CommentField } from '@/shared/ui/comment-field';
import type { CandidateCardProps, CandidateCardView } from '../model';
import styles from './candidate-card.module.scss';

interface CandidateCardNoteProps extends Pick<
    CandidateCardProps,
    | 'candidate'
    | 'note'
    | 'onNote'
    | 'noteDisabled'
    | 'saving'
    | 'saveDisabled'
    | 'onSave'
> {
    view: CandidateCardView;
}

export const CandidateCardNote: FC<CandidateCardNoteProps> = ({
    candidate,
    note,
    onNote,
    noteDisabled,
    saving,
    saveDisabled,
    onSave,
    view,
}) => {
    return (
        <>
            <Title
                as="h4"
                className={`crm-element crm-detail-heading ${styles.noteTitle}`}
            >
                Личная заметка
            </Title>
            <div className={`crm-element crm-layout ${styles.note}`}>
                <CommentField
                    appearance="note"
                    id={`candidate-note-${candidate.id}`}
                    label={view.noteLabel}
                    value={note}
                    onChange={onNote}
                    disabled={noteDisabled}
                    placeholder="Напишите результат общения…"
                />
                <Text as="small" className="crm-element crm-metadata">
                    Заметка видна только вам. Редактируйте её в этом поле.
                </Text>
            </div>
            <Button
                className={styles.save}
                variant="primary"
                icon={
                    <FloppyDiskIcon
                        className="crm-element crm-icon"
                        size={20}
                    />
                }
                pending={saving}
                pendingLabel={view.pendingLabel}
                disabled={saveDisabled}
                onClick={onSave}
            >
                {view.saveLabel}
            </Button>
        </>
    );
};
