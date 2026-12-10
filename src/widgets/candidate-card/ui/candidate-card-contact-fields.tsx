import type { FC } from 'react';
import { Text } from '@/shared/ui/typography';
import { CopyIcon } from '@phosphor-icons/react';
import type { CandidateCardProps, CandidateCardView } from '../model';
import styles from './candidate-card.module.scss';

interface CandidateCardContactFieldsProps extends Pick<
    CandidateCardProps,
    'candidate' | 'phoneLabel' | 'onCopy'
> {
    view: CandidateCardView;
}

export const CandidateCardContactFields: FC<
    CandidateCardContactFieldsProps
> = ({ candidate, phoneLabel, onCopy, view }) => {
    if (!view.showContactFields) {
        return null;
    }

    return (
        <div className={`crm-element crm-layout ${styles.fields}`}>
            {candidate.phone && (
                <div className="crm-element crm-layout">
                    <span className="crm-element crm-content">
                        {view.phoneTitle}
                    </span>
                    <button
                        className={`crm-element crm-action crm-control ${styles.copyPhone}`}
                        type="button"
                        title="Скопировать телефон"
                        onClick={onCopy}
                    >
                        {phoneLabel ?? candidate.phone}
                        <CopyIcon
                            className="crm-element crm-icon"
                            size={20}
                            aria-hidden="true"
                        />
                    </button>
                </div>
            )}
            {view.showSecondaryContact && (
                <div className="crm-element crm-layout">
                    <span className="crm-element crm-content">
                        {view.secondaryContactTitle}
                    </span>
                    <Text as="p" className="crm-element crm-text">
                        {view.secondaryContactValue}
                    </Text>
                </div>
            )}
        </div>
    );
};
