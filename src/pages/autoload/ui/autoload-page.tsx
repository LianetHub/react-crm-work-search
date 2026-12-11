import { AutoloadView } from '@/widgets/autoload-panel';
import { useAutoloadPage } from '../model/use-autoload-page';

export function AutoloadPage() {
    const view = useAutoloadPage();

    return <AutoloadView {...view} />;
}
