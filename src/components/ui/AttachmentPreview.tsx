import { useEffect, useState } from 'react';
import { Download, ExternalLink, FileText, Headphones, Image as ImageIcon } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { fetchMediaAsset, isValidExternalAttachmentUrl } from '@/src/services/storageService';

interface AttachmentPreviewProps {
  assetId?: string;
  url?: string;
  name?: string;
  mimeType?: string;
}

function dataUrlToBlobUrl(dataUrl: string): string | null {
  try {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx < 0) return null;
    const header = dataUrl.slice(0, commaIdx);
    const base64 = dataUrl.slice(commaIdx + 1);
    const mimeMatch = header.match(/^data:([^;]+);base64$/);
    const mime = mimeMatch?.[1] || 'application/octet-stream';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  } catch {
    return null;
  }
}

export function AttachmentPreview({ assetId, url, name, mimeType }: AttachmentPreviewProps) {
  const { lang } = useI18n();
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(
    url && isValidExternalAttachmentUrl(url) ? url : null
  );
  const [resolvedMime, setResolvedMime] = useState<string | undefined>(mimeType);
  const [resolvedName, setResolvedName] = useState<string | undefined>(name);
  const [loading, setLoading] = useState(Boolean(assetId && !url));

  useEffect(() => {
    let active = true;
    let createdBlobUrl: string | null = null;

    if (!assetId) {
      setResolvedUrl(url && isValidExternalAttachmentUrl(url) ? url : null);
      setResolvedMime(mimeType);
      setResolvedName(name);
      setLoading(false);
      return;
    }

    setLoading(true);
    void (async () => {
      try {
        const asset = await fetchMediaAsset(assetId);
        if (!active || !asset) return;
        setResolvedMime(asset.mimeType);
        setResolvedName(asset.fileName);
        if (asset.mimeType === 'application/pdf') {
          createdBlobUrl = dataUrlToBlobUrl(asset.dataUrl);
          setResolvedUrl(createdBlobUrl || asset.dataUrl);
        } else {
          setResolvedUrl(asset.dataUrl);
        }
      } catch {
        if (active) setResolvedUrl(null);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      if (createdBlobUrl) {
        URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [assetId, url, name, mimeType]);

  if (loading) {
    return (
      <div className="rounded-[12px] border border-academy-border bg-academy-canvas p-3 text-xs text-academy-subtle">
        {lang === 'ar' ? 'جارٍ تحميل المرفق...' : 'Loading attachment...'}
      </div>
    );
  }

  if (!resolvedUrl) return null;

  const isExternal = !assetId && isValidExternalAttachmentUrl(resolvedUrl);
  const isAudio =
    Boolean(resolvedMime?.startsWith('audio/')) ||
    /\.(mp3|wav|m4a|webm|ogg)(\?|$)/i.test(resolvedUrl);
  const isImage =
    Boolean(resolvedMime?.startsWith('image/')) ||
    /\.(jpg|jpeg|png|webp)(\?|$)/i.test(resolvedUrl);

  const displayName =
    resolvedName ||
    (isAudio
      ? lang === 'ar'
        ? 'تسجيل صوتي'
        : 'Audio recording'
      : isImage
      ? lang === 'ar'
        ? 'صورة مرفقة'
        : 'Attached image'
      : lang === 'ar'
      ? 'مرفق الواجب'
      : 'Attachment');

  return (
    <div className="rounded-[12px] border border-academy-border bg-academy-canvas p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0 text-academy-navy font-medium">
          {isAudio ? (
            <Headphones className="w-4 h-4 text-academy-emerald shrink-0" />
          ) : isImage ? (
            <ImageIcon className="w-4 h-4 text-academy-emerald shrink-0" />
          ) : (
            <FileText className="w-4 h-4 text-academy-emerald shrink-0" />
          )}
          <span className="truncate">{displayName}</span>
        </div>
        {isExternal ? (
          <a
            href={resolvedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-academy-emerald hover:underline font-medium shrink-0"
          >
            <span>{lang === 'ar' ? 'فتح الرابط' : 'Open link'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <a
            href={resolvedUrl}
            download={displayName}
            className="inline-flex items-center gap-1 text-academy-emerald hover:underline font-medium shrink-0"
          >
            <span>{lang === 'ar' ? 'تحميل' : 'Download'}</span>
            <Download className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {isAudio && (
        <audio controls preload="metadata" src={resolvedUrl} className="w-full h-9">
          {lang === 'ar'
            ? 'المتصفح لا يدعم تشغيل الصوت.'
            : 'Your browser does not support audio playback.'}
        </audio>
      )}

      {isImage && (
        <img
          src={resolvedUrl}
          alt={displayName}
          referrerPolicy="no-referrer"
          className="max-h-56 rounded-[10px] border border-academy-border object-contain bg-white"
        />
      )}
    </div>
  );
}
