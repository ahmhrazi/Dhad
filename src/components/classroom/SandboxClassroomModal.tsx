import { useEffect, useRef, useState } from 'react';
import { Eraser, Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import type { Booking } from '@/src/types/academy';
import { Button } from '@/src/components/ui/AcademyUI';
import { Avatar } from '@/src/components/ui/FormPrimitives';

interface SandboxClassroomModalProps {
  booking: Booking | null;
  participantName: string;
  roleLabel: 'Student' | 'Teacher';
  onClose: () => void;
}

const PEN_COLORS = [
  { label: 'Navy', value: '#14243A' },
  { label: 'Emerald', value: '#167C70' },
  { label: 'Gold', value: '#B48A3E' },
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
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [notes, setNotes] = useState(
    'السَّلَامُ عَلَيْكُمْ — Welcome to today’s Modern Standard Arabic live class.\n\nNotes:\n- Practice vowelized reading\n- Form 3 short nominal sentences'
  );
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!booking) return;
    setSeconds(0);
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
      aria-label={booking.lessonTitle || 'MSA Live Session'}
      className="fixed inset-0 z-50 bg-academy-navy/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
    >
      <div className="animate-gaa-in w-full max-w-5xl bg-academy-surface rounded-[20px] overflow-hidden shadow-[var(--shadow-overlay)] border border-academy-border flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="bg-academy-navy text-white px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] text-academy-gold font-mono tabular-nums">
              Sandbox Classroom · {booking.sessionRoomCode || 'GAA-LIVE'} · {mins}:{secs}
            </div>
            <h2 className="text-sm sm:text-base font-semibold truncate">
              {booking.lessonTitle || 'MSA Live Session'}
            </h2>
          </div>
          <div className="text-xs text-white/75 truncate">
            {participantName} ({roleLabel}) · {booking.teacherName}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid lg:grid-cols-12 gap-5 bg-academy-canvas">
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-academy-surface border border-academy-border rounded-[16px] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-academy-border flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-academy-navy">
                  {lang === 'ar' ? 'لوحة الكتابة التفاعلية' : 'Shared Arabic Whiteboard'}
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
                width={800}
                height={360}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="w-full aspect-[16/7] bg-white cursor-crosshair touch-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-[14px] bg-academy-navy text-white p-4 flex items-center gap-3.5">
                <Avatar name={booking.teacherName || 'Teacher'} tone="emerald" />
                <div className="min-w-0">
                  <div className="text-[11px] text-white/65">
                    {lang === 'ar' ? 'المعلم (تجريبي)' : 'Educator Feed (Sandbox)'}
                  </div>
                  <div className="text-sm font-medium truncate">
                    {booking.teacherName || 'Assigned Teacher'}
                  </div>
                </div>
              </div>
              <div className="rounded-[14px] bg-academy-navy-light text-white p-4 flex items-center gap-3.5">
                <Avatar name={participantName} />
                <div className="min-w-0">
                  <div className="text-[11px] text-white/65">
                    {lang === 'ar' ? 'أنت (تجريبي)' : 'Your Feed (Sandbox)'}
                  </div>
                  <div className="text-sm font-medium truncate">
                    {camOn ? participantName : `${participantName} (Camera Off)`}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-2.5">
            <label htmlFor="classroom-notes" className="text-xs font-semibold text-academy-navy">
              {lang === 'ar' ? 'ملاحظات الحصة المشتركة' : 'Shared Session Notes'}
            </label>
            <textarea
              id="classroom-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={11}
              className="flex-1 w-full rounded-[14px] border border-academy-border bg-academy-surface p-4 text-sm leading-relaxed focus:border-academy-emerald focus:outline-none focus:ring-2 focus:ring-academy-emerald/15"
            />
            <p className="text-[11px] text-academy-subtle leading-relaxed">
              {lang === 'ar'
                ? 'تعمل الغرفة عبر محول فيديو تجريبي معزول لحين ربط مزود البث النهائي.'
                : 'Runs behind the isolated VideoProvider Sandbox Adapter. No external media stream is invoked.'}
            </p>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="bg-academy-surface border-t border-academy-border px-5 py-3.5 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            variant={micOn ? 'outline' : 'danger'}
            size="sm"
            onClick={() => setMicOn((v) => !v)}
          >
            {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            <span>{micOn ? 'Mic On' : 'Muted'}</span>
          </Button>
          <Button
            variant={camOn ? 'outline' : 'danger'}
            size="sm"
            onClick={() => setCamOn((v) => !v)}
          >
            {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
            <span>{camOn ? 'Cam On' : 'Cam Off'}</span>
          </Button>
          <Button variant="danger" size="sm" onClick={onClose}>
            <PhoneOff className="w-4 h-4" />
            <span>{lang === 'ar' ? 'مغادرة الغرفة' : 'Leave Classroom'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
