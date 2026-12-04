import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zipSync, strToU8 } from 'fflate';
import { MAX_CONTRIBUTION_SIZE, CONTRIBUTION_MIME_TYPES, validateContributionFile } from './contributionValidation.js';

test('contribution file accepts a PDF and rejects invalid type, size and header', async () => {
  await validateContributionFile(new File(['%PDF-1.7\n'], 'lesson.pdf', { type: 'application/pdf' }));
  await assert.rejects(validateContributionFile(null), /Chọn file/);
  await assert.rejects(validateContributionFile(new File(['%PDF-'], 'pdf')), /Chọn file/);
  await assert.rejects(validateContributionFile(new File(['%PDF-'], 'lesson.txt')), /định dạng TXT/);
  await assert.rejects(validateContributionFile(new File(['not a pdf'], 'lesson.pdf')), /định dạng PDF/);
  await assert.rejects(validateContributionFile(new File([new Uint8Array(MAX_CONTRIBUTION_SIZE + 1)], 'large.pdf')), /10 MB/);
});

const office = {
  docx: ['word/document.xml', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'],
  pptx: ['ppt/presentation.xml', 'application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml'],
  xlsx: ['xl/workbook.xml', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml'],
};
function packageFile(type, name = `lesson.${type}`, extra = {}) {
  const [part, mime] = office[type];
  return new File([zipSync({
    '[Content_Types].xml': strToU8(`<Types><Override PartName="/${part}" ContentType="${mime}" /></Types>`),
    '_rels/.rels': strToU8('<Relationships/>'),
    [part]: strToU8('<document/>'), ...extra,
  })], name);
}

test('accepts genuine Office package types regardless of browser MIME', async () => {
  for (const ext of Object.keys(office)) {
    assert.deepEqual(await validateContributionFile(packageFile(ext, `lesson.${ext.toUpperCase()}`)), { extension: ext, mime: CONTRIBUTION_MIME_TYPES[ext] });
  }
});

test('rejects renamed ZIPs, wrong Office types and macro/embedded packages', async () => {
  await assert.rejects(validateContributionFile(new File([zipSync({ 'hello.txt': strToU8('Hello') })], 'fake.docx')), /định dạng DOCX/);
  await assert.rejects(validateContributionFile(packageFile('docx', 'fake.xlsx')), /định dạng XLSX/);
  await assert.rejects(validateContributionFile(packageFile('docx', 'macro.docx', { 'word/vbaProject.bin': new Uint8Array([1]) })), /định dạng DOCX/);
  await assert.rejects(validateContributionFile(packageFile('xlsx', 'embedded.xlsx', { 'xl/embeddings/object.bin': new Uint8Array([1]) })), /định dạng XLSX/);
  await assert.rejects(validateContributionFile(packageFile('pptx', 'big.pptx', { '[Content_Types].xml': strToU8('a'.repeat(65537)) })), /định dạng PPTX/);
});

test('accepts UTF-8 text formats, rejects binary content and unapproved extensions', async () => {
  for (const [ext, content] of [['md', '# Bài học\n```js\nconst x = 1;\n```'], ['txt', 'Ghi chú tiếng Việt'], ['csv', 'title,value\nlesson,1']]) {
    const result = await validateContributionFile(new File([content], `lesson.${ext}`));
    assert.equal(result.mime, CONTRIBUTION_MIME_TYPES[ext]);
  }
  for (const bytes of [new Uint8Array([0, 1, 2]), new Uint8Array([0xff, 0xfe]), new Uint8Array([0x50, 0x4b, 3, 4])]) {
    await assert.rejects(validateContributionFile(new File([bytes], 'fake.md')), /định dạng MD/);
  }
  for (const ext of ['doc', 'exe', 'zip', 'docm', 'xlsm', 'pptm', 'json', 'yaml']) {
    await assert.rejects(validateContributionFile(new File(['content'], `lesson.${ext}`)), /Chọn file/);
  }
  await assert.rejects(validateContributionFile(new File([], 'empty.txt')), /Chọn file/);
});

test('retries must retain the original submission format', async () => {
  await assert.rejects(validateContributionFile(new File(['hello'], 'lesson.txt'), 'pdf'), /đúng với lượt gửi ban đầu/);
  await validateContributionFile(new File(['hello'], 'lesson.txt'), 'txt');
});
