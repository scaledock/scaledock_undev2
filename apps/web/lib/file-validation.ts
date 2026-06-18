import { fileTypeFromBuffer } from 'file-type';

const ALLOWED_MIME_TYPES = new Set([
  // Images (SVG is excluded as we don't have DOMPurify)
  'image/png', 'image/jpeg', 'image/webp', 'image/gif',
  // Documents
  'application/pdf', 
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', // pptx
  'application/msword', // doc
  'application/vnd.ms-excel', // xls
  'application/vnd.ms-powerpoint', // ppt
  'text/csv', 
  'text/plain', 
  'application/zip'
]);

const BLOCKED_MIME_TYPES = new Set([
  'application/x-msdownload', 
  'application/x-sh', 
  'application/x-executable', 
  'application/x-msdos-program', 
  'application/javascript', 
  'text/html', 
  'text/xhtml+xml'
]);

export async function validateFile(
  file: { name: string; type?: string; size?: number },
  fileBuffer?: Buffer
) {
  const declaredMimeType = file.type || 'application/octet-stream';
  
  // 1. Explicitly check if it's in the blocklist
  if (BLOCKED_MIME_TYPES.has(declaredMimeType)) {
    throw new Error('Blocked file type.');
  }

  // 2. Validate against explicit allowlist (based on declared MIME)
  if (!ALLOWED_MIME_TYPES.has(declaredMimeType)) {
    throw new Error('Unsupported file type.');
  }

  // 3. Verify magic bytes (if buffer is provided)
  if (fileBuffer) {
    const fileTypeResult = await fileTypeFromBuffer(fileBuffer);
    
    if (fileTypeResult) {
      if (BLOCKED_MIME_TYPES.has(fileTypeResult.mime)) {
          throw new Error('Blocked file type detected via magic bytes.');
      }
    } else {
      if (!declaredMimeType.startsWith('text/')) {
          throw new Error('Unable to verify file magic bytes.');
      }
    }
  }

  // 4. Validate Size Limits (size in bytes)
  if (file.size !== undefined) {
    const sizeMb = file.size / (1024 * 1024);
    
    if (declaredMimeType.startsWith('image/') && sizeMb > 10) {
       throw new Error('Image exceeds 10MB limit.');
    }
    
    if (declaredMimeType === 'application/pdf' && sizeMb > 25) {
       throw new Error('PDF exceeds 25MB limit.');
    }
    
    if (declaredMimeType.includes('officedocument') || declaredMimeType.includes('msword') || declaredMimeType.includes('excel') || declaredMimeType.includes('powerpoint')) {
       if (sizeMb > 25) throw new Error('Office document exceeds 25MB limit.');
    }
    
    if (declaredMimeType === 'application/zip' && sizeMb > 50) {
       throw new Error('ZIP file exceeds 50MB limit.');
    }
  }

  return true;
}
