import AdmZip from 'adm-zip';
import * as fs from 'fs';
import { createExtractorFromData } from 'node-unrar-js';

import { parentPort, workerData } from 'worker_threads';

const data: {
    zipPath: string;
    fileType: string | string[];
    thumbName: string | undefined;
} = workerData;

function readFirstFromZip() {
    const zip = new AdmZip(data.zipPath);
    const fileTypes = Array.isArray(data.fileType)
        ? data.fileType
        : [data.fileType];

    const entries = zip
        .getEntries()
        .filter((entry) => {
            if (entry.entryName.startsWith('__MACOSX/')) {
                return false;
            }

            return fileTypes.some((ft) =>
                entry.entryName.toLocaleLowerCase().endsWith(ft),
            );
        })
        .sort((a, b) => a.entryName.localeCompare(b.entryName));

    const thumb =
        (data.thumbName
            ? entries.find((o) => o.entryName === data.thumbName)
            : entries[0]) ?? entries[0];

    if (thumb) {
        return thumb.getData();
    } else {
        throw new Error(`No image found in zip ${data.zipPath}`);
    }
}

async function readFirstFromRar() {
    const buffer = fs.readFileSync(data.zipPath).buffer;
    const extractor = await createExtractorFromData({ data: buffer });
    const list = extractor.getFileList();
    const fileHeaders = [...list.fileHeaders];

    const fileTypes = Array.isArray(data.fileType)
        ? data.fileType
        : [data.fileType];

    const entries = fileHeaders
        .filter((entry) => {
            if (entry.name.startsWith('__MACOSX/')) {
                return false;
            }
            return fileTypes.some((ft) =>
                entry.name.toLowerCase().endsWith(ft),
            );
        })
        .sort((a, b) => a.name.localeCompare(b.name));

    const thumb =
        (data.thumbName
            ? entries.find((o) => o.name === data.thumbName)
            : entries[0]) ?? entries[0];

    if (thumb) {
        const extracted = await extractor.extract({ files: [thumb.name] });
        const files = [...extracted.files];
        return files[0].extraction;
    } else {
        throw new Error(`No image found in rar ${data.zipPath}`);
    }
}

if (data.zipPath.toLowerCase().endsWith('.cbz')) {
    const result = readFirstFromZip();
    parentPort?.postMessage(result);
} else if (data.zipPath.toLowerCase().endsWith('.cbr')) {
    readFirstFromRar().then((result) => {
        parentPort?.postMessage(result);
    });
}
