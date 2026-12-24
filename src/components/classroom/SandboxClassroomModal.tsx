import { useEffect, useMemo, useRef, useState } from 'react';
import { Eraser, ExternalLink, PenLine, PhoneOff, Video } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { videoProvider } from '@/src/lib/adapters';
import type { Booking } from '@/src/types/academy';
import { Button } from '@/src/components/ui/AcademyUI';

interface SandboxClassroomModalProps {
  booking: Booking | null;
  participantName: string;
  roleLabel: 'Student' | 'Teacher';
  onClose: () => void;
}

const PEN_COLORS = [
  { label: 'Navy', value: '#14243A' },
  { label: 'Emerald', value: '#138572' },
  { label: 'Gold', value: '#E5A024' },
];

export function SandboxClassroomModal({
  booking,
  participantName,
  roleLabel,
  onClose,
}: SandboxClassroomModalProps) {
  const { lang } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [penColor, setPenColor] = useState('#14243A');
  const [activeStage, setActiveStage] = useState<'video' | 'whiteboard'>('video');
  const [notes, setNotes] = useState(
    'السَّلَامُ عَلَيْكُمْ — أهلاً بك في حصة ضَاد المباشرة.\n\nملاحظات الدرس:\n- التدريب على القراءة بالتشكيل\n- تكوين ٣ جمل بسيطة'
  );
  const [seconds, setSeconds] = useState(0);

  const roomCode = booking?.sessionRoomCode || (booking ? `DHAD-${booking.id.slice(-8).toUpperCase()}` : 'DHAD-LIVE');
  const jitsiDomain = videoProvider.getDomain();

  const embedUrl = useMemo(
    () => videoProvider.generateEmbedUrl(roomCode, participantName, lang),
    [roomCode, participantName, lang]
  );

  const externalUrl = useMemo(
    () => videoProvider.generateJoinUrl(roomCode, participantName),
    [roomCode, participantName]
  );

  useEffect(() => {
    if (!booking) return;
    setSeconds(0);
    setActiveStage('video');
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [booking]);

  useEffect(() => {
    if (!booking) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [booking, onClose]);

  if (!booking) return null;

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    drawingRef.current = true;
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearBoard = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={booking.lessonTitle || 'Dhad Live Session'}
      className="fixed inset-0 z-50 bg-academy-navy/85 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5"
    >
      <div className="animate-gaa-in w-full max-w-6xl bg-academy-surface rounded-[22px] overflow-hidden shadow-[var(--shadow-overlay)] border border-academy-border flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="bg-academy-navy text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] text-academy-gold font-mono tabular-nums">
              {lang === 'ar' ? 'فصل ضَاد المباشر · Jitsi' : 'Dhad Live Classroom · Jitsi'} · {roomCode} · {mins}:{secs}
            </div>
            <h2 className="text-sm sm:text-base font-semibold truncate">
              {booking.lessonTitle || (lang === 'ar' ? 'حصة عربية مباشرة' : 'Dhad Live Arabic Session')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden md:inline text-xs text-white/75 truncate">
              {participantName} ({roleLabel}) · {booking.teacherName}
            </span>
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-[10px] px-3 py-1.5 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'ar' ? 'فتح في نافذة جديدة' : 'Open in New Tab'}</span>
            </a>
          </div>
        </div>

        {/* Stage Switcher Bar */}
        <div className="bg-academy-surface border-b border-academy-border px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 bg-academy-surface-muted p-1 rounded-[12px]">
            <button
              type="button"
              onClick={() => setActiveStage('video')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[9px] text-xs font-semibold transition-colors cursor-pointer ${
                activeStage === 'video'
                  ? 'bg-academy-surface text-academy-navy shadow-sm'
                  : 'text-academy-muted hover:text-academy-navy'
              }`}
            >
              <Video className="w-3.5 h-3.5 text-academy-emerald" />
              <span>{lang === 'ar' ? 'الفيديو المباشر' : 'Live Video'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveStage('whiteboard')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[9px] text-xs font-semibold transition-colors cursor-pointer ${
                activeStage === 'whiteboard'
                  ? 'bg-academy-surface text-academy-navy shadow-sm'
                  : 'text-academy-muted hover:text-academy-navy'
              }`}
            >
              <PenLine className="w-3.5 h-3.5 text-academy-gold" />
              <span>{lang === 'ar' ? 'لوحة الكتابة' : 'Whiteboard'}</span>
            </button>
          </div>

          <span className="text-[11px] text-academy-subtle font-mono">
            {jitsiDomain}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 grid lg:grid-cols-12 gap-4 bg-academy-canvas">
          <div className="lg:col-span-9 min-h-[380px] sm:min-h-[480px] flex flex-col">
            {/* Keep Jitsi mounted so audio/video stays connected while using Whiteboard */}
            <div
              className={`flex-1 rounded-[18px] overflow-hidden border border-academy-border bg-[#0F172A] shadow-[var(--shadow-soft)] ${
                activeStage === 'video' ? 'flex flex-col' : 'hidden'
              }`}
            >
              <iframe
                title={`Jitsi Meet - ${roomCode}`}
                src={embedUrl}
                allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
                className="w-full h-full min-h-[380px] sm:min-h-[480px] border-0"
              />
            </div>

            {activeStage === 'whiteboard' && (
              <div className="bg-academy-surface border border-academy-border rounded-[18px] overflow-hidden flex flex-col shadow-[var(--shadow-soft)]">
                <div className="px-4 py-2.5 border-b border-academy-border flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-academy-navy">
                    {lang === 'ar'
                      ? 'لوحة الكتابة التفاعلية (البث الصوتي مستمر)'
                      : 'Shared Arabic Whiteboard (call stays live)'}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      {PEN_COLORS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => setPenColor(c.value)}
                          aria-label={`Use ${c.label} pen`}
                          className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
                            penColor === c.value ? 'ring-2 ring-offset-1 ring-academy-emerald scale-110' : ''
                          }`}
                          style={{ backgroundColor: c.value }}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={clearBoard}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-academy-muted hover:text-academy-navy transition-colors cursor-pointer"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'مسح' : 'Clear'}</span>
                    </button>
                  </div>
                </div>
                <canvas
                  ref={canvasRef}
                  width={900}
                  height={460}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="w-full aspect-[16/9] bg-white cursor-crosshair touch-none"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-3 flex flex-col gap-2.5">
            <label htmlFor="classroom-notes" className="text-xs font-semibold text-academy-navy">
              {lang === 'ar' ? 'ملاحظات الحصة' : 'Session Notes'}
            </label>
            <textarea
              id="classroom-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={12}
              className="flex-1 w-full rounded-[16px] border border-academy-border bg-academy-surface p-3.5 text-sm leading-relaxed focus:border-academy-emerald focus:outline-none focus:ring-2 focus:ring-academy-emerald/15"
            />
            <p className="text-[11px] text-academy-subtle leading-relaxed">
              {lang === 'ar'
                ? 'إذا منع المتصفح الكاميرا أو الميكروفون داخل النافذة، اضغط «فتح في نافذة جديدة» بالأعلى للانضمام مباشرة.'
                : 'If your browser restricts camera/mic inside an embedded frame, click "Open in New Tab" above to join directly.'}
            </p>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="bg-academy-surface border-t border-academy-border px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-academy-subtle">
            {lang === 'ar'
              ? 'الاتصال مباشر ومشفّر عبر Jitsi Meet — اضغط المغادرة عند انتهاء الحصة.'
              : 'Live video powered by Jitsi Meet — click Leave when your lesson finishes.'}
          </p>
          <Button variant="danger" size="sm" onClick={onClose}>
            <PhoneOff className="w-4 h-4" />
            <span>{lang === 'ar' ? 'مغادرة الفصل' : 'Leave Classroom'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
