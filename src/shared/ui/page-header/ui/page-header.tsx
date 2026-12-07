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
    <h1 className="crm-element crm-title">{title}</h1>
    {subtitle && <p className="crm-element crm-text">{subtitle}</p>}
  </header>
);
