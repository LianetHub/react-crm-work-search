import { AutoloadView } from '@/widgets/autoload-panel';
import { useAutoloadPage } from '../model/use-autoload-page';

export function AutoloadPage({ embedded = false }: { embedded?: boolean }) {
    const view = useAutoloadPage({ embedded });

    return <AutoloadView {...view} />;
}
