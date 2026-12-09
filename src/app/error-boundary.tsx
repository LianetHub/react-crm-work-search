import { Component, type ReactNode } from 'react';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { AccessScreen } from './access-screen';

interface Props {
    children: ReactNode;
    home?: string;
}
export class ErrorBoundary extends Component<Props, { hasError: boolean }> {
    state = { hasError: false };
    static getDerivedStateFromError() {
        return { hasError: true };
    }
    render() {
        if (this.state.hasError) {
            return (
                <AccessScreen
                    code="500"
                    title="Не удалось загрузить страницу"
                    text="Сервис временно недоступен. Попробуйте ещё раз через некоторое время."
                    note="Если ошибка повторяется, обратитесь к администратору"
                    actionLabel="Попробовать снова"
                    actionIcon={
                        <ArrowClockwiseIcon
                            className="crm-element crm-icon"
                            data-refresh-icon
                            size={20}
                        />
                    }
                    onAction={() => this.setState({ hasError: false })}
                    secondaryLabel="В кабинет"
                    onSecondary={() => {
                        window.location.assign(this.props.home ?? '/login');
                    }}
                />
            );
        }

        return this.props.children;
    }
}
