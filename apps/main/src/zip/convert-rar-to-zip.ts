import path from 'path';
import { executeWorker } from '../helpers/execute-worker';

export async function convertRarToZip(filePath: string) {
    const workerPath = path.join(__dirname, 'convert-rar-to-zip-worker.js');

    return await executeWorker<string[]>(workerPath, {
        filePath,
    });
}
