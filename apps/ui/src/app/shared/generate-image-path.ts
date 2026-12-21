export function generateImagePath(
    id: number,
    type: 'char' | 'team' | 'loc' | 'arc',
    timeStamp?: Date,
) {
    const ts = timeStamp ? `?${timeStamp.getTime()}` : '';
    return `${type}-img://${id}${ts}`;
}

export function generateImageCssSrc(
    id: number,
    type: 'char' | 'team' | 'loc' | 'arc',
    timeStamp?: Date,
) {
    return `url("${generateImagePath(id, type, timeStamp)}")`;
}
