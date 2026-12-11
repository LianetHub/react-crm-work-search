import { formatAge } from '@/shared/lib';
import { originalResumeUrl } from '@/entities/candidate';
import type { CandidateCardProps } from './types';

export function getCandidateSource(source: string): string {
    if (source === 'work') {
        return 'Work.ua';
    }

    if (source === 'robotaua') {
        return 'Robota.ua';
    }

    return 'Вручную';
}

export function getCandidateCardView(
    {
        candidate,
        city,
        variant = 'card',
        email,
        experienceTitle,
    }: Pick<
        CandidateCardProps,
        'candidate' | 'city' | 'variant' | 'email' | 'experienceTitle'
    >,
    narrow: boolean,
) {
    const carousel = variant === 'carousel';
    const desktopCarousel = carousel && !narrow;
    const source = getCandidateSource(candidate.source);
    const metadata = [
        city,
        candidate.age !== null ? formatAge(candidate.age) : '',
        source,
    ]
        .filter(Boolean)
        .join(', ');

    return {
        carousel,
        desktopCarousel,
        source,
        name: candidate.fullName ?? 'Имя не указано',
        metadata,
        original: originalResumeUrl(candidate.originalUrl),
        showContactFields: Boolean(candidate.phone || email || desktopCarousel),
        showSecondaryContact: desktopCarousel || Boolean(email),
        phoneTitle: desktopCarousel ? 'Контактный телефон' : 'Телефон',
        secondaryContactTitle: desktopCarousel
            ? 'Источник'
            : 'Электронная почта',
        secondaryContactValue: desktopCarousel ? source : email,
        experienceHeading: desktopCarousel
            ? (experienceTitle ?? 'Опыт работы')
            : 'Опыт работы',
        experienceSubheading: desktopCarousel ? undefined : experienceTitle,
        workTitle: carousel ? 'Результат общения' : 'Работа с кандидатом',
        statusLabel: carousel ? 'Изменить статус' : 'Текущий статус',
        noteLabel: desktopCarousel ? 'Личная заметка' : 'Текст заметки',
        saveLabel: carousel ? 'Сохранить и продолжить' : 'Сохранить изменения',
        pendingLabel: narrow ? 'Сохраняем изменения…' : undefined,
    };
}

export type CandidateCardView = ReturnType<typeof getCandidateCardView>;
