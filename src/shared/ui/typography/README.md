# Title и Text

Импорт: `@/shared/ui/typography`.

`Title` по умолчанию выводит `h2`, `Text` — `p`. Свойство `as` задаёт HTML-тег независимо от размера текста. Передаются нативные атрибуты, обработчики событий, `ref`, `className` и `style`; дополнительных DOM-обёрток нет.

```tsx
<Title as="h1" className={styles.heading}>Кандидаты</Title>
<Text as="span" size="sm" color="muted">Описание</Text>
```

Опциональные настройки:

- `size`: `xs` (0.75rem), `sm` (1rem), `md` (1.25rem), `lg` (1.5rem), `xl` (1.75rem), `2xl` (2rem), `3xl` (2.5rem).
- `color`: `inherit`, `default`, `muted`, `secondary`, `accent`, `success`, `warning`, `danger`, `on-accent`. Цвета используют общие токены обеих тем.
- `weight`, `align`, `lineHeight`: соответствующие значения CSS.

Без этих настроек компонент не задаёт типографические стили: оформление остаётся за существующими классами. Переданный `className` заменяет стандартный класс (`crm-element crm-section-title` или `crm-element crm-text`). Значения `style` имеют приоритет над настройками компонента.
