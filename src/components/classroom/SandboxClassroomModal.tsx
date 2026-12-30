import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Eraser,
  MessageSquare,
  Mic,
  MicOff,
  MonitorOff,
  MonitorUp,
  NotebookPen,
  PenLine,
  PhoneOff,
  RefreshCw,
  Send,
  User,
  Video,
  VideoOff,
  Wifi,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { useAuth } from '@/src/components/auth/AuthContext';
import type { Booking } from '@/src/types/academy';
import { Button } from '@/src/components/ui/AcademyUI';
import {
  addIceCandidateDoc,
  addWhiteboardStroke,
  bumpWhiteboardVersion,
  clearIceCandidates,
  ensureLiveRoom,
  publishAnswer,
  publishOffer,
  saveSharedSessionNotes,
  sendLiveMessage,
  setLiveRoomPresence,
  subscribeIceCandidates,
  subscribeLiveMessages,
  subscribeLiveRoom,
  subscribeWhiteboardStrokes,
  WEBRTC_ICE_SERVERS,
  type LiveMessageDoc,
  type LivePeerRole,
  type LiveRoomDoc,
  type LiveSenderRole,
  type WhiteboardStrokeDoc,
} from '@/src/services/liveClassroomService';

interface SandboxClassroomModalProps {
  booking: Booking | null;
  participantName: string;
  roleLabel: 'Student' | 'Teacher';
  onClose: () => void;
}

const PEN_COLORS = [
  { label: 'Forest', value: '#2F5D46' },
  { label: 'Navy', value: '#14243A' },
  { label: 'Coral', value: '#E05A47' },
  { label: 'Gold', value: '#D9A81F' },
];

const CANVAS_W = 900;
const CANVAS_H = 460;

type ConnectionPhase = 'initializing' | 'waiting' | 'connecting' | 'connected' | 'reconnecting';

function encodePointsCsv(points: Array<{ x: number; y: number }>): string {
  const step = points.length > 260 ? Math.ceil(points.length / 260) : 1;
  const sampled: string[] = [];
  for (let i = 0; i < points.length; i += step) {
    sampled.push(`${Math.round(points[i].x)},${Math.round(points[i].y)}`);
  }
  const last = points[points.length - 1];
  if (last && sampled.length > 0) {
    const tail = `${Math.round(last.x)},${Math.round(last.y)}`;
    if (sampled[sampled.length - 1] !== tail) sampled.push(tail);
  }
  return sampled.join(';').slice(0, 8000);
}

function drawStrokeOnCtx(
  ctx: CanvasRenderingContext2D,
  color: string,
  width: number,
  points: Array<{ x: number; y: number }>
): void {
  if (points.length === 0) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  if (points.length === 1) {
    ctx.lineTo(points[0].x + 0.5, points[0].y + 0.5);
  } else {
    for (let i = 1; i < points.length; i += 1) {
      ctx.lineTo(points[i].x, points[i].y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function parsePointsCsv(csv: string): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = [];
  for (const pair of csv.split(';')) {
    const [xs, ys] = pair.split(',');
    const x = Number(xs);
    const y = Number(ys);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      out.push({ x, y });
    }
  }
  return out;
}

export function SandboxClassroomModal({
  booking,
  participantName,
  roleLabel,
  onClose,
}: SandboxClassroomModalProps) {
  const { lang } = useI18n();
  const { user, isAdmin } = useAuth();

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const addedCandidateIdsRef = useRef<Set<string>>(new Set());
  const appliedOfferRef = useRef<string>('');
  const appliedAnswerRef = useRef<string>('');
  const creatingOfferRef = useRef(false);
  const currentGenerationRef = useRef<number>(1);
  const notesDirtyRef = useRef(false);

  const drawingRef = useRef(false);
  const activeStrokePtsRef = useRef<Array<{ x: number; y: number }>>([]);
  const remoteStrokesRef = useRef<WhiteboardStrokeDoc[]>([]);

  const [activeStage, setActiveStage] = useState<'video' | 'whiteboard'>('video');
  const [sideTab, setSideTab] = useState<'chat' | 'notes'>('chat');
  const [penColor, setPenColor] = useState('#2F5D46');
  const [penWidth, setPenWidth] = useState(4);

  const [seconds, setSeconds] = useState(0);
  const [phase, setPhase] = useState<ConnectionPhase>('initializing');
  const [roomData, setRoomData] = useState<LiveRoomDoc | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [hasRemoteMedia, setHasRemoteMedia] = useState(false);
  const [callGeneration, setCallGeneration] = useState(1);
  const [whiteboardVersion, setWhiteboardVersion] = useState(0);

  const [messages, setMessages] = useState<LiveMessageDoc[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const defaultNotes =
    lang === 'ar'
      ? 'السَّلَامُ عَلَيْكُمْ — أهلاً بك في حصة أكاديمية العربية الأفضل المباشرة.\n\nملاحظات الدرس:\n- التدريب على القراءة بالتشكيل\n- تكوين ٣ جمل بسيطة'
      : 'As-salamu alaykum — Welcome to your live Arabic Best Class session.\n\nLesson notes:\n- Practice reading with tashkeel\n- Form 3 short sentences';

  const [notes, setNotes] = useState(defaultNotes);
  const [savingNotes, setSavingNotes] = useState(false);

  const bookingId = booking?.id || '';
  const roomCode =
    booking?.sessionRoomCode || (booking ? `ABC-${booking.id.slice(-8).toUpperCase()}` : 'ABC-LIVE');

  const peerRole: LivePeerRole =
    roleLabel === 'Teacher' || (user && booking && user.uid === booking.teacherUid) ? 'host' : 'guest';

  const senderRole: LiveSenderRole =
    roleLabel === 'Teacher' ? 'teacher' : isAdmin ? 'admin' : 'student';

  const otherPartyName =
    roleLabel === 'Teacher'
      ? booking?.studentName || (lang === 'ar' ? 'الطالب' : 'Student')
      : booking?.teacherName || (lang === 'ar' ? 'المعلم' : 'Teacher');

  const otherPartyOnline =
    peerRole === 'host' ? Boolean(roomData?.guestOnline) : Boolean(roomData?.hostOnline);

  const redrawCanvas = useCallback((strokes: WhiteboardStrokeDoc[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of strokes) {
      drawStrokeOnCtx(ctx, s.color, s.width, parsePointsCsv(s.pointsCsv));
    }
  }, []);

  const attachLocalTracks = useCallback((pc: RTCPeerConnection) => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const existingSenders = pc.getSenders();
    for (const track of stream.getTracks()) {
      const alreadyAdded = existingSenders.some((s) => s.track && s.track.id === track.id);
      if (!alreadyAdded) {
        pc.addTrack(track, stream);
      }
    }
  }, []);

  const acquireLocalMedia = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMediaError(
        lang === 'ar'
          ? 'متصفحك لا يدعم تشغيل الكاميرا والميكروفون داخل الصفحة.'
          : 'Your browser does not support camera/microphone access here.'
      );
      setCamEnabled(false);
      setMicEnabled(false);
      return null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setMediaError(null);
      setMicEnabled(true);
      setCamEnabled(true);
      if (pcRef.current) {
        attachLocalTracks(pcRef.current);
      }
      return stream;
    } catch {
      // Try audio-only fallback before reporting error
      try {
        const audioOnly = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
        });
        localStreamRef.current = audioOnly;
        setCamEnabled(false);
        setMicEnabled(true);
        setMediaError(
          lang === 'ar'
            ? 'تعذّر الوصول إلى الكاميرا؛ تم تفعيل الصوت فقط. يمكنك متابعة السبورة والدردشة.'
            : 'Camera unavailable; microphone-only mode is active.'
        );
        if (pcRef.current) {
          attachLocalTracks(pcRef.current);
        }
        return audioOnly;
      } catch {
        setCamEnabled(false);
        setMicEnabled(false);
        setMediaError(
          lang === 'ar'
            ? 'يرجى السماح بصلاحية الكاميرا أو الميكروفون في المتصفح. لا تزال السبورة والدردشة تعملان.'
            : 'Please allow camera/mic permissions in your browser. Whiteboard and chat remain active.'
        );
        return null;
      }
    }
  }, [attachLocalTracks, lang]);

  const flushPendingCandidates = useCallback(async (pc: RTCPeerConnection) => {
    const queued = pendingCandidatesRef.current.splice(0, pendingCandidatesRef.current.length);
    for (const c of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(c));
      } catch {
        // Ignore stale or duplicate ICE candidates
      }
    }
  }, []);

  const createPeerConnection = useCallback(
    (activeBookingId: string, activeUid: string, generation: number): RTCPeerConnection => {
      if (pcRef.current) {
        try {
          pcRef.current.close();
        } catch {
          // ignore
        }
      }

      const pc = new RTCPeerConnection(WEBRTC_ICE_SERVERS);
      pcRef.current = pc;
      appliedOfferRef.current = '';
      appliedAnswerRef.current = '';
      addedCandidateIdsRef.current.clear();
      pendingCandidatesRef.current = [];
      currentGenerationRef.current = generation;

      const remoteStream = new MediaStream();
      remoteStreamRef.current = remoteStream;
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
      }

      attachLocalTracks(pc);

      pc.ontrack = (event) => {
        const stream = event.streams[0];
        if (stream) {
          remoteStreamRef.current = stream;
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = stream;
          }
        } else if (event.track) {
          remoteStream.addTrack(event.track);
        }
        setHasRemoteMedia(true);
        setPhase('connected');
      };

      pc.onicecandidate = (event) => {
        if (!event.candidate) return;
        void addIceCandidateDoc({
          bookingId: activeBookingId,
          senderUid: activeUid,
          senderRole: peerRole,
          callGeneration: generation,
          candidate: event.candidate.toJSON(),
        });
      };

      pc.onconnectionstatechange = () => {
        const state = pc.connectionState;
        if (state === 'connected') {
          setPhase('connected');
        } else if (state === 'connecting') {
          setPhase('connecting');
        } else if (state === 'disconnected' || state === 'failed') {
          setPhase('reconnecting');
          setHasRemoteMedia(false);
        }
      };

      return pc;
    },
    [attachLocalTracks, peerRole]
  );

  // Stop all media streams cleanly on close/unmount
  const teardownMedia = useCallback(() => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {
        // ignore
      }
      pcRef.current = null;
    }
    setHasRemoteMedia(false);
    setScreenSharing(false);
  }, []);

  // Session timer & escape key
  useEffect(() => {
    if (!booking) return;
    setSeconds(0);
    setActiveStage('video');
    setSideTab('chat');
    setRoomError(null);
    notesDirtyRef.current = false;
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

  // Main live classroom initialization & WebRTC signaling subscription
  useEffect(() => {
    if (!booking || !user) return;
    let cancelled = false;
    let unsubRoom: (() => void) | null = null;
    let unsubMessages: (() => void) | null = null;

    const startRoom = async () => {
      setPhase('initializing');
      setRoomError(null);
      await acquireLocalMedia();
      if (cancelled) return;

      let room: LiveRoomDoc;
      try {
        room = await ensureLiveRoom({
          bookingId: booking.id,
          studentUid: booking.studentUid,
          teacherUid: booking.teacherUid,
          roomCode,
          role: peerRole,
        });
      } catch {
        if (!cancelled) {
          setRoomError(
            lang === 'ar'
              ? 'تعذّر فتح غرفة الحصة المباشرة. تأكد من صلاحيات الحساب واتصال الإنترنت.'
              : 'Could not initialize the live room. Please check your permissions and connection.'
          );
          setPhase('waiting');
        }
        return;
      }

      if (cancelled) return;
      const initialGen = room.callGeneration || 1;
      setRoomData(room);
      setCallGeneration(initialGen);
      setWhiteboardVersion(room.whiteboardVersion || 0);
      if (room.sessionNotes && !notesDirtyRef.current) {
        setNotes(room.sessionNotes);
      }

      const pc = createPeerConnection(booking.id, user.uid, initialGen);
      setPhase('waiting');

      // If host, create initial WebRTC offer right away
      if (peerRole === 'host' && !creatingOfferRef.current) {
        creatingOfferRef.current = true;
        try {
          const offer = await pc.createOffer({
            offerToReceiveAudio: true,
            offerToReceiveVideo: true,
          });
          await pc.setLocalDescription(offer);
          await publishOffer({
            bookingId: booking.id,
            uid: user.uid,
            offer,
            callGeneration: initialGen,
          });
        } catch {
          // Non-fatal; user can hit Reconnect
        } finally {
          creatingOfferRef.current = false;
        }
      }

      unsubRoom = subscribeLiveRoom(booking.id, async (latest) => {
        if (cancelled || !latest) return;
        setRoomData(latest);

        const nextWbVer = latest.whiteboardVersion || 0;
        setWhiteboardVersion((prev) => (prev !== nextWbVer ? nextWbVer : prev));

        if (latest.sessionNotes !== undefined && !notesDirtyRef.current) {
          setNotes(latest.sessionNotes);
        }

        const nextGen = latest.callGeneration || 1;
        let activePc = pcRef.current;

        if (!activePc || nextGen !== currentGenerationRef.current) {
          activePc = createPeerConnection(booking.id, user.uid, nextGen);
          setCallGeneration(nextGen);
        }

        // Guest handles incoming offer -> answers
        if (
          peerRole === 'guest' &&
          latest.offerSdp &&
          latest.offerSdp !== appliedOfferRef.current
        ) {
          appliedOfferRef.current = latest.offerSdp;
          try {
            setPhase('connecting');
            const offerInit = JSON.parse(latest.offerSdp) as RTCSessionDescriptionInit;
            await activePc.setRemoteDescription(new RTCSessionDescription(offerInit));
            await flushPendingCandidates(activePc);
            const answer = await activePc.createAnswer();
            await activePc.setLocalDescription(answer);
            await publishAnswer({
              bookingId: booking.id,
              uid: user.uid,
              answer,
            });
          } catch {
            setPhase('reconnecting');
          }
        }

        // Host handles incoming answer
        if (
          peerRole === 'host' &&
          latest.answerSdp &&
          latest.answerSdp.length > 10 &&
          latest.answerSdp !== appliedAnswerRef.current
        ) {
          appliedAnswerRef.current = latest.answerSdp;
          try {
            setPhase('connecting');
            const answerInit = JSON.parse(latest.answerSdp) as RTCSessionDescriptionInit;
            await activePc.setRemoteDescription(new RTCSessionDescription(answerInit));
            await flushPendingCandidates(activePc);
          } catch {
            setPhase('reconnecting');
          }
        }
      });

      unsubMessages = subscribeLiveMessages(booking.id, (msgs) => {
        if (!cancelled) setMessages(msgs);
      });
    };

    void startRoom();

    return () => {
      cancelled = true;
      unsubRoom?.();
      unsubMessages?.();
      void setLiveRoomPresence(booking.id, peerRole, false);
      teardownMedia();
    };
  }, [
    acquireLocalMedia,
    booking,
    createPeerConnection,
    flushPendingCandidates,
    lang,
    peerRole,
    roomCode,
    teardownMedia,
    user,
  ]);

  // Subscribe to ICE candidates for current call generation
  useEffect(() => {
    if (!booking || !user) return;
    const unsub = subscribeIceCandidates(booking.id, callGeneration, async (candDoc) => {
      if (candDoc.senderUid === user.uid) return;
      if (addedCandidateIdsRef.current.has(candDoc.id)) return;
      addedCandidateIdsRef.current.add(candDoc.id);

      let parsed: RTCIceCandidateInit;
      try {
        parsed = JSON.parse(candDoc.candidateJson) as RTCIceCandidateInit;
      } catch {
        return;
      }

      const pc = pcRef.current;
      if (pc && pc.remoteDescription) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(parsed));
        } catch {
          // ignore
        }
      } else {
        pendingCandidatesRef.current.push(parsed);
      }
    });
    return () => unsub();
  }, [booking, callGeneration, user]);

  // Subscribe to synced whiteboard strokes for current board version
  useEffect(() => {
    if (!booking) return;
    const unsub = subscribeWhiteboardStrokes(booking.id, whiteboardVersion, (strokes) => {
      remoteStrokesRef.current = strokes;
      redrawCanvas(strokes);
    });
    return () => unsub();
  }, [booking, redrawCanvas, whiteboardVersion]);

  // Re-attach local/remote video streams when switching back to Video stage
  useEffect(() => {
    if (activeStage === 'video') {
      if (localVideoRef.current && localStreamRef.current) {
        localVideoRef.current.srcObject = screenStreamRef.current || localStreamRef.current;
      }
      if (remoteVideoRef.current && remoteStreamRef.current) {
        remoteVideoRef.current.srcObject = remoteStreamRef.current;
      }
    } else {
      redrawCanvas(remoteStrokesRef.current);
    }
  }, [activeStage, redrawCanvas]);

  // Auto-scroll chat to latest message
  useEffect(() => {
    chatScrollRef.current?.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages.length, sideTab]);

  if (!booking) return null;

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  const toggleMic = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const next = !micEnabled;
    stream.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
    setMicEnabled(next);
  };

  const toggleCam = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const next = !camEnabled;
    stream.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
    setCamEnabled(next);
  };

  const toggleScreenShare = async () => {
    if (screenSharing) {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
        screenStreamRef.current = null;
      }
      const camTrack = localStreamRef.current?.getVideoTracks()[0];
      const sender = pcRef.current?.getSenders().find((s) => s.track?.kind === 'video');
      if (sender && camTrack) {
        await sender.replaceTrack(camTrack).catch(() => undefined);
      }
      if (localVideoRef.current && localStreamRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }
      setScreenSharing(false);
      return;
    }

    if (!navigator.mediaDevices?.getDisplayMedia) return;
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = screenStream.getVideoTracks()[0];
      screenStreamRef.current = screenStream;
      const sender = pcRef.current?.getSenders().find((s) => s.track?.kind === 'video');
      if (sender && screenTrack) {
        await sender.replaceTrack(screenTrack).catch(() => undefined);
      }
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = screenStream;
      }
      setScreenSharing(true);
      screenTrack.onended = () => {
        screenStreamRef.current = null;
        const camTrack = localStreamRef.current?.getVideoTracks()[0];
        const s = pcRef.current?.getSenders().find((x) => x.track?.kind === 'video');
        if (s && camTrack) {
          void s.replaceTrack(camTrack).catch(() => undefined);
        }
        if (localVideoRef.current && localStreamRef.current) {
          localVideoRef.current.srcObject = localStreamRef.current;
        }
        setScreenSharing(false);
      };
    } catch {
      // User canceled screen share picker
    }
  };

  const handleReconnect = async () => {
    if (!user || !booking) return;
    const nextGen = (currentGenerationRef.current || 1) + 1;
    setPhase('connecting');
    setHasRemoteMedia(false);
    await clearIceCandidates(booking.id);
    const pc = createPeerConnection(booking.id, user.uid, nextGen);
    setCallGeneration(nextGen);

    if (peerRole === 'host') {
      try {
        const offer = await pc.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true,
        });
        await pc.setLocalDescription(offer);
        await publishOffer({
          bookingId: booking.id,
          uid: user.uid,
          offer,
          callGeneration: nextGen,
        });
      } catch {
        setPhase('reconnecting');
      }
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !chatInput.trim() || sendingChat) return;
    setSendingChat(true);
    try {
      await sendLiveMessage({
        bookingId: booking.id,
        senderUid: user.uid,
        senderName: participantName,
        senderRole,
        text: chatInput,
      });
      setChatInput('');
    } finally {
      setSendingChat(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!booking) return;
    setSavingNotes(true);
    await saveSharedSessionNotes(booking.id, notes);
    notesDirtyRef.current = false;
    setSavingNotes(false);
  };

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
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pt = getCoords(e);
    drawingRef.current = true;
    activeStrokePtsRef.current = [pt];
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getCoords(e);
    activeStrokePtsRef.current.push(pt);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const pts = activeStrokePtsRef.current;
    activeStrokePtsRef.current = [];
    if (!user || pts.length === 0) return;
    const pointsCsv = encodePointsCsv(pts);
    void addWhiteboardStroke({
      bookingId: booking.id,
      senderUid: user.uid,
      color: penColor,
      width: penWidth,
      pointsCsv,
      boardVersion: whiteboardVersion,
    });
  };

  const clearBoard = async () => {
    const nextVersion = whiteboardVersion + 1;
    setWhiteboardVersion(nextVersion);
    remoteStrokesRef.current = [];
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    try {
      await bumpWhiteboardVersion(booking.id, nextVersion);
    } catch {
      // ignore if offline
    }
  };

  const phaseText =
    phase === 'connected'
      ? lang === 'ar'
        ? 'متصل الآن'
        : 'Connected'
      : phase === 'connecting'
      ? lang === 'ar'
        ? 'جاري ربط الصوت والفيديو...'
        : 'Connecting video & audio...'
      : phase === 'reconnecting'
      ? lang === 'ar'
        ? 'جاري إعادة الاتصال...'
        : 'Reconnecting...'
      : phase === 'initializing'
      ? lang === 'ar'
        ? 'جاري تجهيز الغرفة...'
        : 'Preparing room...'
      : otherPartyOnline
      ? lang === 'ar'
        ? `${otherPartyName} داخل الغرفة — جاري الربط`
        : `${otherPartyName} is in the room — linking...`
      : lang === 'ar'
      ? `بانتظار انضمام ${otherPartyName}...`
      : `Waiting for ${otherPartyName}...`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={booking.lessonTitle || 'Arabic Best Class Live Classroom'}
      className="fixed inset-0 z-50 bg-[#14241C]/88 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
    >
      <div className="animate-gaa-in w-full max-w-6xl bg-white rounded-[22px] overflow-hidden shadow-2xl border border-[#DCE6D8] flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="bg-[#213B2E] text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#FCDC64]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    phase === 'connected' ? 'bg-[#86C770]' : 'bg-[#FCDC64] animate-pulse'
                  }`}
                />
                <span>{phaseText}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-white/80">
                {roomCode} · {mins}:{secs}
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-semibold truncate">
              {booking.lessonTitle || (lang === 'ar' ? 'حصة عربية مباشرة' : 'Live Arabic Lesson')}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/85">
            <Wifi className="w-3.5 h-3.5 text-[#86C770]" />
            <span className="hidden sm:inline truncate max-w-[200px]">
              {participantName} · {otherPartyName}
            </span>
          </div>
        </div>

        {/* Stage Switcher Bar */}
        <div className="bg-[#FAFAFA] border-b border-[#E5ECE2] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 bg-[#EDF3EB] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveStage('video')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeStage === 'video'
                  ? 'bg-white text-[#213B2E] shadow-sm'
                  : 'text-[#556B5E] hover:text-[#213B2E]'
              }`}
            >
              <Video className="w-3.5 h-3.5 text-[#2F5D46]" />
              <span>{lang === 'ar' ? 'البث المباشر' : 'Live Video'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveStage('whiteboard')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeStage === 'whiteboard'
                  ? 'bg-white text-[#213B2E] shadow-sm'
                  : 'text-[#556B5E] hover:text-[#213B2E]'
              }`}
            >
              <PenLine className="w-3.5 h-3.5 text-[#C99B10]" />
              <span>{lang === 'ar' ? 'السبورة التفاعلية' : 'Shared Whiteboard'}</span>
            </button>
          </div>

          <span className="text-[11px] font-semibold text-[#2F5D46]">
            {lang === 'ar' ? 'فصل مباشر داخل المنصة' : 'Built-in Live Classroom'}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 grid lg:grid-cols-12 gap-4 bg-[#F4F7F3]">
          {/* Primary Stage */}
          <div className="lg:col-span-8 min-h-[360px] sm:min-h-[460px] flex flex-col gap-3">
            {roomError && (
              <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] px-4 py-2.5 text-xs font-medium">
                {roomError}
              </div>
            )}

            {mediaError && (
              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                <span>{mediaError}</span>
                <button
                  type="button"
                  onClick={() => void acquireLocalMedia()}
                  className="font-bold underline cursor-pointer shrink-0"
                >
                  {lang === 'ar' ? 'إعادة المحاولة' : 'Retry'}
                </button>
              </div>
            )}

            {/* Live Video Stage (kept mounted when on Whiteboard so audio/video stays live) */}
            <div
              className={`relative flex-1 rounded-2xl overflow-hidden bg-[#16271F] border border-[#2B4638] min-h-[340px] sm:min-h-[430px] ${
                activeStage === 'video' ? 'flex items-center justify-center' : 'hidden'
              }`}
            >
              {/* Remote Video */}
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={`w-full h-full object-cover ${hasRemoteMedia ? 'block' : 'hidden'}`}
              />

              {!hasRemoteMedia && (
                <div className="flex flex-col items-center justify-center text-center px-6 py-10 gap-3 text-white">
                  <div className="w-20 h-20 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
                    <User className="w-9 h-9 text-[#FCDC64]" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-bold">{otherPartyName}</p>
                    <p className="text-xs text-white/75 max-w-sm leading-relaxed">
                      {otherPartyOnline
                        ? lang === 'ar'
                          ? 'الطرف الآخر موجود داخل الغرفة، يتم الآن إنشاء اتصال الفيديو والصوت مباشرة...'
                          : 'The other participant is here — establishing peer-to-peer video and audio...'
                        : lang === 'ar'
                        ? 'سيظهر البث هنا فور دخول الطرف الآخر إلى الحصة من داخل المنصة.'
                        : 'Video will appear automatically as soon as the other participant joins from their portal.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Local Self-View PIP */}
              <div className="absolute bottom-3 end-3 w-32 sm:w-44 aspect-video rounded-xl overflow-hidden border-2 border-white/30 bg-[#0D1913] shadow-lg">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className={`w-full h-full object-cover ${
                    screenSharing ? '' : '-scale-x-100'
                  } ${camEnabled || screenSharing ? 'block' : 'hidden'}`}
                />
                {!camEnabled && !screenSharing && (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-white/75 text-[10px]">
                    <VideoOff className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'الكاميرا مغلقة' : 'Camera off'}</span>
                  </div>
                )}
                <div className="absolute bottom-1 start-1.5 px-1.5 py-0.5 rounded bg-black/55 text-[10px] text-white font-medium truncate max-w-[90%]">
                  {lang === 'ar' ? 'أنت' : 'You'}
                </div>
              </div>
            </div>

            {/* Synced Collaborative Whiteboard */}
            {activeStage === 'whiteboard' && (
              <div className="flex-1 bg-white border border-[#DCE6D8] rounded-2xl overflow-hidden flex flex-col shadow-sm">
                <div className="px-4 py-2.5 border-b border-[#E5ECE2] bg-[#FAFAFA] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold text-[#213B2E]">
                    {lang === 'ar'
                      ? 'السبورة المشتركة (متزامنة لحظياً · الصوت مستمر)'
                      : 'Shared Whiteboard (real-time sync · audio stays live)'}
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
                            penColor === c.value
                              ? 'ring-2 ring-offset-1 ring-[#2F5D46] scale-110'
                              : ''
                          }`}
                          style={{ backgroundColor: c.value }}
                        />
                      ))}
                    </div>
                    <select
                      aria-label={lang === 'ar' ? 'حجم القلم' : 'Pen width'}
                      value={penWidth}
                      onChange={(e) => setPenWidth(Number(e.target.value))}
                      className="text-xs border border-[#DCE6D8] rounded-lg px-2 py-1 bg-white text-[#213B2E]"
                    >
                      <option value={2}>{lang === 'ar' ? 'رفيع' : 'Fine'}</option>
                      <option value={4}>{lang === 'ar' ? 'متوسط' : 'Medium'}</option>
                      <option value={8}>{lang === 'ar' ? 'عريض' : 'Bold'}</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void clearBoard()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#556B5E] hover:text-[#213B2E] transition-colors cursor-pointer"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'مسح للجميع' : 'Clear'}</span>
                    </button>
                  </div>
                </div>
                <canvas
                  ref={canvasRef}
                  width={CANVAS_W}
                  height={CANVAS_H}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="w-full flex-1 aspect-[900/460] bg-white cursor-crosshair touch-none"
                />
              </div>
            )}

            {/* In-Platform Media Controls */}
            <div className="bg-white border border-[#DCE6D8] rounded-2xl px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    micEnabled
                      ? 'bg-[#EDF3EB] text-[#213B2E] hover:bg-[#DFEBE0]'
                      : 'bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]'
                  }`}
                >
                  {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  <span>
                    {micEnabled
                      ? lang === 'ar'
                        ? 'كتم'
                        : 'Mute'
                      : lang === 'ar'
                      ? 'تشغيل الصوت'
                      : 'Unmute'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleCam}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    camEnabled
                      ? 'bg-[#EDF3EB] text-[#213B2E] hover:bg-[#DFEBE0]'
                      : 'bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]'
                  }`}
                >
                  {camEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  <span>
                    {camEnabled
                      ? lang === 'ar'
                        ? 'إيقاف الكاميرا'
                        : 'Stop Video'
                      : lang === 'ar'
                      ? 'تشغيل الكاميرا'
                      : 'Start Video'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => void toggleScreenShare()}
                  className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    screenSharing
                      ? 'bg-[#FCDC64] text-[#213B2E]'
                      : 'bg-[#EDF3EB] text-[#213B2E] hover:bg-[#DFEBE0]'
                  }`}
                >
                  {screenSharing ? (
                    <MonitorOff className="w-4 h-4" />
                  ) : (
                    <MonitorUp className="w-4 h-4" />
                  )}
                  <span>
                    {screenSharing
                      ? lang === 'ar'
                        ? 'إيقاف المشاركة'
                        : 'Stop Share'
                      : lang === 'ar'
                      ? 'مشاركة الشاشة'
                      : 'Share Screen'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleReconnect()}
                  title={lang === 'ar' ? 'إعادة ربط الاتصال' : 'Reconnect call'}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#FAFAFA] hover:bg-[#EDF3EB] border border-[#DCE6D8] text-[#455B4F] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">
                    {lang === 'ar' ? 'إعادة ربط' : 'Reconnect'}
                  </span>
                </button>
              </div>

              <Button variant="danger" size="sm" onClick={onClose}>
                <PhoneOff className="w-4 h-4" />
                <span>{lang === 'ar' ? 'مغادرة' : 'Leave'}</span>
              </Button>
            </div>
          </div>

          {/* Sidebar: Live Chat & Shared Notes */}
          <div className="lg:col-span-4 bg-white border border-[#DCE6D8] rounded-2xl overflow-hidden flex flex-col min-h-[320px] max-h-[540px] shadow-sm">
            <div className="grid grid-cols-2 border-b border-[#E5ECE2] bg-[#FAFAFA]">
              <button
                type="button"
                onClick={() => setSideTab('chat')}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                  sideTab === 'chat'
                    ? 'text-[#213B2E] border-b-2 border-[#2F5D46] bg-white'
                    : 'text-[#62776B] hover:text-[#213B2E]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'الدردشة' : 'Chat'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSideTab('notes')}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                  sideTab === 'notes'
                    ? 'text-[#213B2E] border-b-2 border-[#2F5D46] bg-white'
                    : 'text-[#62776B] hover:text-[#213B2E]'
                }`}
              >
                <NotebookPen className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'الملاحظات' : 'Notes'}</span>
              </button>
            </div>

            {sideTab === 'chat' ? (
              <div className="flex-1 flex flex-col min-h-0">
                <div
                  ref={chatScrollRef}
                  className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-[#FBFDFB]"
                >
                  {messages.length === 0 ? (
                    <p className="text-xs text-[#6B7E73] text-center py-8 leading-relaxed">
                      {lang === 'ar'
                        ? 'ابدأ المحادثة مع الطرف الآخر أو اكتب الكلمات والجمل أثناء الدرس.'
                        : 'Say hello or share Arabic words and sentences during the lesson.'}
                    </p>
                  ) : (
                    messages.map((m) => {
                      const isMine = user?.uid === m.senderUid;
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                        >
                          <span className="text-[10px] text-[#6B7E73] mb-0.5 px-1">
                            {m.senderName}
                          </span>
                          <div
                            className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-relaxed break-words ${
                              isMine
                                ? 'bg-[#2F5D46] text-white'
                                : 'bg-[#EDF3EB] text-[#1F2D27]'
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={(e) => void handleSendChat(e)}
                  className="p-2.5 border-t border-[#E5ECE2] bg-white flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={lang === 'ar' ? 'اكتب رسالة...' : 'Write a message...'}
                    maxLength={800}
                    className="flex-1 rounded-xl border border-[#DCE6D8] bg-[#FAFAFA] px-3 py-2 text-xs focus:border-[#2F5D46] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingChat || !chatInput.trim()}
                    aria-label={lang === 'ar' ? 'إرسال' : 'Send'}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#2F5D46] hover:bg-[#244A37] disabled:opacity-45 text-white transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex-1 flex flex-col p-3 gap-2.5">
                <textarea
                  value={notes}
                  onChange={(e) => {
                    notesDirtyRef.current = true;
                    setNotes(e.target.value);
                  }}
                  onBlur={() => void handleSaveNotes()}
                  rows={12}
                  maxLength={4000}
                  className="flex-1 w-full rounded-xl border border-[#DCE6D8] bg-[#FAFAFA] p-3 text-xs leading-relaxed focus:border-[#2F5D46] focus:outline-none resize-none"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[#6B7E73]">
                    {lang === 'ar'
                      ? 'تُحفظ تلقائياً وتُشارك داخل الحصة'
                      : 'Shared notes saved automatically'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleSaveNotes()}
                    disabled={savingNotes}
                    className="px-3 py-1.5 rounded-lg bg-[#EDF3EB] hover:bg-[#DFEBE0] text-[11px] font-bold text-[#213B2E] cursor-pointer"
                  >
                    {savingNotes
                      ? lang === 'ar'
                        ? 'جاري الحفظ...'
                        : 'Saving...'
                      : lang === 'ar'
                      ? 'حفظ'
                      : 'Save'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
