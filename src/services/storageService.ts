import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import type { InterfaceLanguage, MediaAsset } from '@/src/types/academy';

export interface UploadedAsset {
  assetId?: string;
  url?: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
}

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_ATTACHMENT_MIMES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'audio/mpeg',
  'audio/wav',
  'audio/mp4',
  'audio/webm',
  'audio/ogg',
];

const MAX_ATTACHMENT_RAW_BYTES = 680_000;
const MAX_TEACHER_AVATAR_DATA_URL_CHARS = 92_000;

const mediaAssetCache = new Map<string, MediaAsset>();

function genAssetId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode image.'));
    };
    img.src = objectUrl;
  });
}

async function compressImageToDataUrl(
  file: File,
  maxDimension: number,
  initialQuality: number,
  maxDataUrlChars: number
): Promise<{ dataUrl: string; sizeBytes: number; mimeType: 'image/jpeg' }> {
  const img = await loadImage(file);
  const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
  let targetW = Math.max(1, Math.round(img.width * scale));
  let targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image compression is not supported in this browser.');
  }

  let quality = initialQuality;
  for (let attempt = 0; attempt < 5; attempt++) {
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrl.length <= maxDataUrlChars) {
      const approxBytes = Math.round(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);
      return {
        dataUrl,
        sizeBytes: Math.max(1, approxBytes),
        mimeType: 'image/jpeg',
      };
    }
    quality = Math.max(0.42, quality - 0.12);
    targetW = Math.max(120, Math.round(targetW * 0.8));
    targetH = Math.max(120, Math.round(targetH * 0.8));
  }

  throw new Error('Image could not be compressed small enough. Please choose a smaller image.');
}

export async function prepareTeacherAvatar(
  file: File,
  lang: InterfaceLanguage,
  onProgress?: (percent: number) => void
): Promise<UploadedAsset> {
  if (!IMAGE_MIME_TYPES.includes(file.type)) {
    throw new Error(
      lang === 'ar'
        ? 'يرجى اختيار صورة بصيغة JPG أو PNG أو WebP.'
        : 'Please select a JPG, PNG, or WebP image.'
    );
  }
  onProgress?.(25);
  try {
    const compressed = await compressImageToDataUrl(
      file,
      360,
      0.8,
      MAX_TEACHER_AVATAR_DATA_URL_CHARS
    );
    onProgress?.(100);
    return {
      url: compressed.dataUrl,
      name: file.name.slice(0, 120),
      sizeBytes: compressed.sizeBytes,
      mimeType: compressed.mimeType,
    };
  } catch {
    throw new Error(
      lang === 'ar'
        ? 'تعذر ضغط الصورة. يرجى اختيار صورة أصغر أو استخدام رابط مباشر.'
        : 'Could not compress image. Please pick a smaller image or use a link.'
    );
  }
}

export async function uploadAssignmentAttachment(
  file: File,
  studentUid: string,
  teacherUid: string,
  assignmentId: string,
  lang: InterfaceLanguage,
  onProgress?: (percent: number) => void
): Promise<UploadedAsset> {
  const isImage = IMAGE_MIME_TYPES.includes(file.type);
  if (!ALLOWED_ATTACHMENT_MIMES.includes(file.type)) {
    throw new Error(
      lang === 'ar'
        ? 'الصيغة غير مدعومة. الصيغ المتاحة: صورة (JPG/PNG/WebP)، صوت (MP3/WAV/M4A/WebM)، أو PDF.'
        : 'Unsupported file type. Allowed: images (JPG/PNG/WebP), audio, or PDF.'
    );
  }

  onProgress?.(20);

  let dataUrl: string;
  let mimeType = file.type;
  let sizeBytes = file.size;

  if (isImage) {
    try {
      const compressed = await compressImageToDataUrl(file, 1200, 0.72, 860_000);
      dataUrl = compressed.dataUrl;
      mimeType = compressed.mimeType;
      sizeBytes = compressed.sizeBytes;
    } catch {
      throw new Error(
        lang === 'ar'
          ? 'تعذر ضغط الصورة. جرّب صورة أصغر أو ضع رابط Google Drive.'
          : 'Could not compress image. Try a smaller photo or share a Google Drive link.'
      );
    }
  } else {
    if (file.size > MAX_ATTACHMENT_RAW_BYTES) {
      throw new Error(
        lang === 'ar'
          ? 'للحفظ المجاني المباشر، الحد الأقصى لملفات الصوت وPDF هو 650 KB. للملفات الأكبر استخدم خانة رابط Google Drive بالأسفل.'
          : 'Direct free uploads support audio/PDF up to 650 KB. For larger files, paste a Google Drive link below.'
      );
    }
    dataUrl = await readFileAsDataUrl(file);
  }

  onProgress?.(60);

  const assetId = genAssetId('ast');
  const clampedSize = Math.max(1, Math.min(700_000, Math.round(sizeBytes)));
  const cleanName = (file.name || 'attachment').trim().slice(0, 120);

  if (dataUrl.length > 960_000) {
    throw new Error(
      lang === 'ar'
        ? 'حجم الملف أكبر من الحد المجاني المباشر. يرجى استخدام رابط Google Drive.'
        : 'File is too large for direct free storage. Please paste a Google Drive link.'
    );
  }

  await setDoc(doc(db, 'media_assets', assetId), {
    id: assetId,
    ownerUid: studentUid,
    teacherUid,
    assignmentId,
    kind: 'assignment_attachment',
    fileName: cleanName,
    mimeType,
    sizeBytes: clampedSize,
    dataUrl,
    createdAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `media_assets/${assetId}`));

  onProgress?.(100);

  mediaAssetCache.set(assetId, {
    id: assetId,
    ownerUid: studentUid,
    teacherUid,
    assignmentId,
    kind: 'assignment_attachment',
    fileName: cleanName,
    mimeType,
    sizeBytes: clampedSize,
    dataUrl,
    createdAt: null,
  });

  return {
    assetId,
    name: cleanName,
    sizeBytes: clampedSize,
    mimeType,
  };
}

export async function uploadPaymentReceipt(
  file: File,
  buyerUid: string,
  orderId: string,
  lang: InterfaceLanguage,
  onProgress?: (percent: number) => void
): Promise<UploadedAsset> {
  const isImage = IMAGE_MIME_TYPES.includes(file.type);
  const isPdf = file.type === 'application/pdf';
  if (!isImage && !isPdf) {
    throw new Error(
      lang === 'ar'
        ? 'يرجى رفع صورة الإيصال (JPG/PNG/WebP) أو ملف PDF.'
        : 'Please upload a receipt image (JPG/PNG/WebP) or PDF.'
    );
  }

  onProgress?.(20);
  let dataUrl: string;
  let mimeType = file.type;
  let sizeBytes = file.size;

  if (isImage) {
    try {
      const compressed = await compressImageToDataUrl(file, 1200, 0.72, 860_000);
      dataUrl = compressed.dataUrl;
      mimeType = compressed.mimeType;
      sizeBytes = compressed.sizeBytes;
    } catch {
      throw new Error(
        lang === 'ar'
          ? 'تعذر ضغط صورة الإيصال. جرّب صورة أصغر.'
          : 'Could not compress receipt image. Please try a smaller file.'
      );
    }
  } else {
    if (file.size > MAX_ATTACHMENT_RAW_BYTES) {
      throw new Error(
        lang === 'ar'
          ? 'الحد الأقصى لملف PDF هو 650 KB.'
          : 'Maximum PDF receipt size is 650 KB.'
      );
    }
    dataUrl = await readFileAsDataUrl(file);
  }

  onProgress?.(65);
  const assetId = genAssetId('rcp');
  const clampedSize = Math.max(1, Math.min(700_000, Math.round(sizeBytes)));
  const cleanName = (file.name || 'receipt').trim().slice(0, 120);

  if (dataUrl.length > 960_000) {
    throw new Error(
      lang === 'ar'
        ? 'حجم الإيصال أكبر من الحد المسموح. يرجى رفع صورة مضغوطة.'
        : 'Receipt file is too large. Please upload a smaller image.'
    );
  }

  await setDoc(doc(db, 'media_assets', assetId), {
    id: assetId,
    ownerUid: buyerUid,
    orderId,
    kind: 'payment_receipt',
    fileName: cleanName,
    mimeType,
    sizeBytes: clampedSize,
    dataUrl,
    createdAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `media_assets/${assetId}`));

  onProgress?.(100);
  mediaAssetCache.set(assetId, {
    id: assetId,
    ownerUid: buyerUid,
    orderId,
    kind: 'payment_receipt',
    fileName: cleanName,
    mimeType,
    sizeBytes: clampedSize,
    dataUrl,
    createdAt: null,
  });

  return {
    assetId,
    name: cleanName,
    sizeBytes: clampedSize,
    mimeType,
  };
}

export async function fetchMediaAsset(assetId: string): Promise<MediaAsset | null> {
  if (!assetId) return null;
  const cached = mediaAssetCache.get(assetId);
  if (cached) return cached;
  try {
    const snap = await getDoc(doc(db, 'media_assets', assetId));
    if (!snap.exists()) return null;
    const data = snap.data() as MediaAsset;
    mediaAssetCache.set(assetId, data);
    return data;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `media_assets/${assetId}`);
  }
}

export function isValidExternalAttachmentUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 600) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
