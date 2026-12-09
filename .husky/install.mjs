if (
    process.env.HUSKY !== '0' &&
    process.env.NODE_ENV !== 'production' &&
    !process.env.CI
) {
    const { default: install } = await import('husky');
    const error = install();
    if (error) {
        console.error(error);
        process.exitCode = 1;
    }
}
