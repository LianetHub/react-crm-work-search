const agePluralRules = new Intl.PluralRules('ru');

export function formatAge(age: number): string {
    switch (agePluralRules.select(age)) {
        case 'one':
            return `${age} год`;
        case 'few':
            return `${age} года`;
        default:
            return `${age} лет`;
    }
}
