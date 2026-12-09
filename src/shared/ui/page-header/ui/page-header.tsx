import { Text, Title } from '@/shared/ui/typography';
import type { FC } from 'react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    className?: string;
}

export const PageHeader: FC<PageHeaderProps> = ({
    title,
    subtitle,
    className = '',
}) => (
    <header className={`crm-element crm-header ${className}`}>
        <Title as="h1" className="crm-element crm-title">
            {title}
        </Title>
        {subtitle && (
            <Text as="p" className="crm-element crm-text">
                {subtitle}
            </Text>
        )}
    </header>
);
