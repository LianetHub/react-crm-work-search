import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import type { CandidateCardProps, CandidateCardView } from '../model';
import styles from './candidate-card.module.scss';

interface CandidateCardExperienceProps extends Pick<
    CandidateCardProps,
    'candidate' | 'skills'
> {
    view: CandidateCardView;
}

export const CandidateCardExperience: FC<CandidateCardExperienceProps> = ({
    candidate,
    skills,
    view,
}) => {
    return (
        <>
            {candidate.experience && (
                <>
                    <Title as="h3" className="crm-element crm-subheading">
                        {view.experienceHeading}
                    </Title>
                    <div
                        className={`crm-element crm-layout ${styles.experience}`}
                    >
                        {view.experienceSubheading && (
                            <Title
                                as="h4"
                                className="crm-element crm-detail-heading"
                            >
                                {view.experienceSubheading}
                            </Title>
                        )}
                        <Text as="p" className="crm-element crm-text">
                            {candidate.experience}
                        </Text>
                    </div>
                </>
            )}
            {(candidate.education || skills) && (
                <div className={`crm-element crm-layout ${styles.additional}`}>
                    {candidate.education && (
                        <div className="crm-element crm-layout">
                            <Title
                                as="h4"
                                className="crm-element crm-detail-heading"
                            >
                                Образование
                            </Title>
                            <Text as="p" className="crm-element crm-text">
                                {candidate.education}
                            </Text>
                        </div>
                    )}
                    {skills && (
                        <div className="crm-element crm-layout">
                            <Title
                                as="h4"
                                className="crm-element crm-detail-heading"
                            >
                                Языки и навыки
                            </Title>
                            <Text as="p" className="crm-element crm-text">
                                {skills}
                            </Text>
                        </div>
                    )}
                </div>
            )}
        </>
    );
};
