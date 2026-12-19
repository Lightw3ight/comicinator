import AdmZip from 'adm-zip';
import * as fs from 'fs';
import { createExtractorFromData } from 'node-unrar-js';
import * as path from 'path';

import { parentPort, workerData } from 'worker_threads';

const data: { filePath: string } = workerData;

async function convertRarToZip(filePath: string) {
    try {
        console.log('Reading RAR file into buffer');
        const buffer = fs.readFileSync(filePath).buffer;
        console.log('Creating extractor from data');
        const extractor = await createExtractorFromData({ data: buffer });
        console.log('Extractor created, now extracting all files');
        const extracted = await extractor.extract();
        console.log('Extraction to memory completed, creating ZIP in memory');
        const files = [...extracted.files];

        const zip = new AdmZip();
        for (const file of files) {
            if (!file.fileHeader.flags.directory && file.extraction) {
                zip.addFile(file.fileHeader.name, Buffer.from(file.extraction));
            }
        }

        const parsed = path.parse(filePath);
        const newPath = path.join(parsed.dir, parsed.name + '.cbz');
        console.log('Creating ZIP file at:', newPath);
        zip.writeZip(newPath);
        console.log('ZIP created, deleting source RAR file');
        fs.unlinkSync(filePath);
        return newPath;
    } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        console.error('Error during conversion:', errorMessage);
        parentPort?.postMessage({ error: errorMessage });
        throw err;
    }
}

convertRarToZip(data.filePath).then((newPath) => {
    parentPort?.postMessage(newPath);
});
