const LETTERS: Readonly<Record<string, string>> = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'h',
    ґ: 'g',
    д: 'd',
    е: 'e',
    ё: 'yo',
    ж: 'zh',
    з: 'z',
    и: 'y',
    і: 'i',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ф: 'f',
    х: 'kh',
    ц: 'ts',
    ч: 'ch',
    ш: 'sh',
    щ: 'shch',
    ы: 'y',
    э: 'e',
};
const POSITIONAL_LETTERS: Readonly<Record<string, readonly [string, string]>> =
    {
        є: ['ye', 'ie'],
        ї: ['yi', 'i'],
        й: ['y', 'i'],
        ю: ['yu', 'iu'],
        я: ['ya', 'ia'],
    };

/** Latin identifier derived from the current city name, shared by both sources. */
export function citySourceId(name: string): string {
    return name
        .trim()
        .toLowerCase()
        .replace(/['’ʼьъ]/gu, '')
        .replace(/зг/gu, 'zgh')
        .split(/[\s-]+/u)
        .map((word) =>
            Array.from(word, (letter, index) => {
                const positional = POSITIONAL_LETTERS[letter];

                return positional
                    ? positional[index === 0 ? 0 : 1]
                    : (LETTERS[letter] ?? letter);
            }).join(''),
        )
        .join('-')
        .normalize('NFKD')
        .replace(/\p{M}/gu, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 255)
        .replace(/-+$/g, '');
}
