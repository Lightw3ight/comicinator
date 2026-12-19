const JPG_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

export function isImage(filePath: string) {
    if (filePath.startsWith('__MACOSX/')) {
        return false;
    }
    const ext = filePath
        .substring(filePath.lastIndexOf('.'))
        .toLocaleLowerCase();
    return JPG_EXT.includes(ext);
}
