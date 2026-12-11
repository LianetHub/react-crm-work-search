import { AutoloadView } from '@/widgets/autoload-panel';
import { useAutoloadPage } from '../model/use-autoload-page';

export function AutoloadPage({ regions = false }: { regions?: boolean }) {
    const view = useAutoloadPage({ regions });

    return <AutoloadView {...view} />;
}
