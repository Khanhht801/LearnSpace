import { unzipSync } from 'fflate';

export const MAX_CONTRIBUTION_SIZE = 10 * 1024 * 1024;
export const CONTRIBUTION_FORMAT_LABEL = 'PDF, DOCX, PPTX, XLSX, MD, TXT, CSV';
const officeTypes = {
  docx: ['word/document.xml', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'],
  pptx: ['ppt/presentation.xml', 'application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml'],
  xlsx: ['xl/workbook.xml', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml'],
};
export const CONTRIBUTION_MIME_TYPES = Object.freeze({
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  md: 'text/markdown', txt: 'text/plain', csv: 'text/csv',
});
export const CONTRIBUTION_ACCEPT = Object.keys(CONTRIBUTION_MIME_TYPES).map((ext) => `.${ext}`).join(',');

export function contributionExtension(name) {
  return /\.([^./\\]+)$/.exec(String(name || ''))?.[1].toLowerCase() || '';
}

function validateOffice(bytes, extension) {
  const names = new Set();
  let expanded = 0;
  const entries = unzipSync(bytes, { filter(entry) {
    expanded += entry.originalSize;
    if (names.has(entry.name) || names.size >= 2000 || expanded > 100 * 1024 * 1024 || /(?:vbaProject|activeX|embeddings)/i.test(entry.name)) throw new Error('Unsafe package');
    names.add(entry.name);
    if (entry.name !== '[Content_Types].xml') return false;
    if (entry.originalSize > 65536) throw new Error('Manifest too large');
    return true;
  } });
  const [main, contentType] = officeTypes[extension];
  if (!names.has(main) || !names.has('_rels/.rels') || !entries['[Content_Types].xml']) throw new Error('Missing Office structure');
  const manifest = new TextDecoder('utf-8', { fatal: true }).decode(entries['[Content_Types].xml']);
  if (!manifest.includes(contentType) || !manifest.includes(`/${main}`) || /macroEnabled|vbaProject|activeX|oleObject/i.test(manifest)) throw new Error('Invalid Office type');
}

export async function validateContributionFile(file, expectedExtension) {
  if (!file || !file.size || file.size > MAX_CONTRIBUTION_SIZE) throw new Error('Chọn file có dung lượng từ 1 byte đến 10 MB.');
  const extension = contributionExtension(file.name);
  if (!Object.hasOwn(CONTRIBUTION_MIME_TYPES, extension)) throw new Error(`Chọn file ${CONTRIBUTION_FORMAT_LABEL}.`);
  if (expectedExtension && extension !== expectedExtension) throw new Error(`Chọn file ${expectedExtension.toUpperCase()} đúng với lượt gửi ban đầu.`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  try {
    if (extension === 'pdf') {
      if (new TextDecoder().decode(bytes.subarray(0, 5)) !== '%PDF-') throw new Error('Invalid PDF');
    } else if (Object.hasOwn(officeTypes, extension)) {
      validateOffice(bytes, extension);
    } else {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      const hasControlCharacters = bytes.some((byte) => byte < 32 && byte !== 9 && byte !== 10 && byte !== 13);
      if (hasControlCharacters || text.startsWith('%PDF-') || text.startsWith('PK\u0003\u0004')) throw new Error('Not plain text');
    }
  } catch {
    throw new Error(`File không có định dạng ${extension.toUpperCase()} hợp lệ. File văn bản cần dùng mã hóa UTF-8; file Office không được chứa macro hoặc đối tượng nhúng.`);
  }
  return { extension, mime: CONTRIBUTION_MIME_TYPES[extension] };
}
