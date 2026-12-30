const minTouchHeight = 48;

export function touchPadding(height: number) {
    return (minTouchHeight - height) / 2;
}

export function verticalHitSlop(height: number) {
    const padding = touchPadding(height);
    return { bottom: padding, top: padding };
}
