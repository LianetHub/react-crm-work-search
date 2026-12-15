import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { CandidateAvatar } from '@/shared/ui/candidate-avatar';
import {
    CandidateContacts,
    ResumeInfo,
    CandidateFacts,
    ResumeMatches,
} from '@/features/candidates';
import { CandidateCardContactFields } from './candidate-card-contact-fields';
import { CandidateCardExperience } from './candidate-card-experience';
import type { CandidateCardProps, CandidateCardView } from '../model';
import styles from './candidate-card.module.scss';

interface CandidateCardDetailsProps extends Pick<
    CandidateCardProps,
    | 'candidate'
    | 'skills'
    | 'phoneLabel'
    | 'onCopy'
    | 'onContact'
    | 'contactFeedback'
> {
    view: CandidateCardView;
}

export const CandidateCardDetails: FC<CandidateCardDetailsProps> = ({
    candidate,
    skills,
    phoneLabel,
    onCopy,
    onContact,
    contactFeedback,
    view,
}) => {
    return (
        <article className={`crm-element crm-card ${styles.details}`}>
            <ResumeInfo
                candidate={candidate}
                source={view.source}
                showOriginal
            />
            <div className={`crm-element crm-layout ${styles.profile}`}>
                <CandidateAvatar
                    className={styles.avatar}
                    name={candidate.fullName}
                    src={candidate.photoUrl}
                />
                <div className="crm-element crm-layout">
                    <Title as="h2" className="crm-element crm-section-title">
                        {view.name}
                    </Title>
                    {candidate.jobTitle && (
                        <Text as="p" className="crm-element crm-text">
                            {candidate.jobTitle}
                        </Text>
                    )}
                    <CandidateFacts candidate={candidate} city={view.city} />
                </div>
            </div>
            <ResumeMatches candidate={candidate} />
            <hr className="crm-element crm-divider" />
            <CandidateCardContactFields
                candidate={candidate}
                phoneLabel={phoneLabel}
                onCopy={onCopy}
                view={view}
            />
            <CandidateCardExperience
                candidate={candidate}
                skills={skills}
                view={view}
            />
            <CandidateContacts
                className={styles.contacts}
                onContact={onContact}
                phone={candidate.phone}
            />
            {contactFeedback && (
                <div
                    className={`crm-element crm-layout ${styles.contactFeedback}`}
                >
                    {contactFeedback}
                </div>
            )}
        </article>
    );
};
