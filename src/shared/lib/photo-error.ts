export function photoError(file: File): string | undefined {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        return 'Выберите изображение JPEG, PNG или WebP.';
    }
    if (!file.size || file.size > 50 * 1024 * 1024) {
        return 'Выберите непустой файл размером до 50 МБ.';
    }
}
