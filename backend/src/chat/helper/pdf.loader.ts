import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { Document } from '@langchain/core/documents';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function normalizeFilePath(inputPath: string): string {
  let cleanPath = inputPath.trim();
  if (cleanPath.startsWith('file://')) {
    try {
      cleanPath = fileURLToPath(cleanPath);
    } catch {
      cleanPath = cleanPath.replace(/^file:\/\//, '');
    }
  }
  return resolve(cleanPath);
}

export async function loadPdfAsDocuments(
  filePath: string,
): Promise<Document[]> {
  const normalizedPath = normalizeFilePath(filePath);
  const loader = new PDFLoader(normalizedPath);
  const docs = await loader.load();
  return docs.map(
    (d) =>
      new Document({
        pageContent: d.pageContent,
        metadata: { ...(d.metadata || {}), source: normalizedPath },
      }),
  );
}
