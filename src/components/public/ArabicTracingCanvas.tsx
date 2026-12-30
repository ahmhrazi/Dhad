import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';

interface StrokePoint {
  x: number;
  y: number;
}

interface ArabicTracingCanvasProps {
  letter: string;
  accentHex: string;
  onProgress?: (hasStrokes: boolean, strokeCount: number) => void;
}

/**
 * Tactile DPR-scaled HTML5 canvas for tracing Arabic letters over a soft
 * calligraphic Amiri guide with baseline handwriting lines.
 */
export function ArabicTracingCanvas({
  letter,
  accentHex,
  onProgress,
}: ArabicTracingCanvasProps) {
  const { lang } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<StrokePoint[][]>([]);
  const activeStrokeRef = useRef<StrokePoint[] | null>(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;
  const [strokeCount, setStrokeCount] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Subtle Arabic handwriting baseline guidelines
    const baselineY = height * 0.68;
    const caplineY = height * 0.28;
    ctx.save();
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(20, 36, 58, 0.10)';
    ctx.beginPath();
    ctx.moveTo(16, caplineY);
    ctx.lineTo(width - 16, caplineY);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(19, 133, 114, 0.20)';
    ctx.beginPath();
    ctx.moveTo(16, baselineY);
    ctx.lineTo(width - 16, baselineY);
    ctx.stroke();
    ctx.restore();

    // Soft guided calligraphic stencil beneath ink strokes (scales for single letters or short words)
    const strippedLen = letter.replace(/[\u064B-\u065F\u0670\u0640\s]/g, '').length;
    const targetFontSize =
      strippedLen <= 1
        ? Math.round(Math.min(width * 0.62, height * 0.78))
        : strippedLen <= 3
        ? Math.round(Math.min(width * 0.36, height * 0.56))
        : Math.round(Math.min(width * (0.78 / Math.max(strippedLen * 0.42, 1.4)), height * 0.48));

    ctx.save();
    ctx.font = `700 ${Math.max(targetFontSize, 42)}px "Amiri", "IBM Plex Sans Arabic", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(20, 36, 58, 0.08)';
    ctx.fillText(letter, width / 2, height * 0.52);

    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = `${accentHex}55`;
    ctx.strokeText(letter, width / 2, height * 0.52);
    ctx.restore();

    // Draw smooth rounded ink strokes
    const drawSingleStroke = (points: StrokePoint[]) => {
      if (points.length === 0) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = accentHex;
      ctx.fillStyle = accentHex;
      ctx.lineWidth = 10;

      if (points.length === 1) {
        ctx.beginPath();
        ctx.arc(points[0].x, points[0].y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length - 1; i += 1) {
        const midX = (points[i].x + points[i + 1].x) / 2;
        const midY = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
      ctx.restore();
    };

    for (const stroke of strokesRef.current) {
      drawSingleStroke(stroke);
    }
    if (activeStrokeRef.current) {
      drawSingleStroke(activeStrokeRef.current);
    }
  }, [letter, accentHex]);

  // Reset strokes whenever the active letter changes
  useEffect(() => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    onProgressRef.current?.(false, 0);
    renderCanvas();
  }, [letter, accentHex, renderCanvas]);

  // Keep canvas sharp across resize and font load
  useEffect(() => {
    renderCanvas();
    const handleResize = () => renderCanvas();
    window.addEventListener('resize', handleResize);
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(renderCanvas).catch(() => {});
    }
    return () => window.removeEventListener('resize', handleResize);
  }, [renderCanvas]);

  const getPointerPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = getPointerPoint(e);
    activeStrokeRef.current = [point];
    setIsDrawing(true);
    renderCanvas();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    activeStrokeRef.current.push(getPointerPoint(e));
    renderCanvas();
  };

  const finishStroke = () => {
    if (!activeStrokeRef.current) return;
    if (activeStrokeRef.current.length > 0) {
      strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
      const nextCount = strokesRef.current.length;
      setStrokeCount(nextCount);
      onProgress?.(nextCount > 0, nextCount);
    }
    activeStrokeRef.current = null;
    setIsDrawing(false);
    renderCanvas();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    const nextCount = strokesRef.current.length;
    setStrokeCount(nextCount);
    onProgress?.(nextCount > 0, nextCount);
    renderCanvas();
  };

  const handleClear = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    onProgress?.(false, 0);
    renderCanvas();
  };

  return (
    <div className="w-full space-y-2.5">
      <div className="relative h-44 sm:h-52 w-full rounded-[20px] bg-[#FCF9F2] border border-academy-border overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          style={{ touchAction: 'none' }}
          aria-label={
            lang === 'ar'
              ? `لوحة رسم وتتبع حرف ${letter}`
              : `Tracing canvas for letter ${letter}`
          }
          className={`w-full h-full block ${isDrawing ? 'cursor-grabbing' : 'cursor-crosshair'}`}
        />

        {strokeCount === 0 && (
          <div className="pointer-events-none absolute bottom-2.5 inset-x-0 text-center text-[11px] font-medium text-academy-subtle/90">
            {lang === 'ar'
              ? 'مرّر إصبعك أو الفأرة فوق الحرف لتتبّع شكله'
              : 'Trace over the letter outline with your finger or mouse'}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-academy-subtle">
          {strokeCount > 0
            ? lang === 'ar'
              ? 'أحسنت! جرّب حرفاً آخر أو أعد الرسم'
              : 'Lovely stroke! Try another letter or trace again'
            : lang === 'ar'
            ? 'دفتر الخط التفاعلي'
            : 'Interactive tracing sheet'}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokeCount === 0}
            className="inline-flex items-center gap-1 rounded-full border border-academy-border bg-academy-surface px-2.5 py-1 text-[11px] font-medium text-academy-navy hover:bg-academy-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            aria-label={lang === 'ar' ? 'تراجع عن آخر خط' : 'Undo last stroke'}
          >
            <Undo2 className="w-3 h-3" />
            <span>{lang === 'ar' ? 'تراجع' : 'Undo'}</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={strokeCount === 0}
            className="inline-flex items-center gap-1 rounded-full border border-academy-border bg-academy-surface px-2.5 py-1 text-[11px] font-medium text-academy-navy hover:bg-academy-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            aria-label={lang === 'ar' ? 'مسح اللوحة' : 'Clear canvas'}
          >
            <RotateCcw className="w-3 h-3" />
            <span>{lang === 'ar' ? 'مسح' : 'Clear'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
