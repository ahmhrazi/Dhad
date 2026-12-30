import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';

export type LiveRoomStatus = 'waiting' | 'live' | 'ended';
export type LivePeerRole = 'host' | 'guest';
export type LiveSenderRole = 'teacher' | 'student' | 'admin';

export interface LiveRoomDoc {
  bookingId: string;
  studentUid: string;
  teacherUid: string;
  roomCode: string;
  status: LiveRoomStatus;
  offerSdp?: string;
  offerByUid?: string;
  answerSdp?: string;
  answerByUid?: string;
  hostOnline?: boolean;
  guestOnline?: boolean;
  sessionNotes?: string;
  whiteboardVersion: number;
  callGeneration: number;
  updatedAt?: unknown;
}

export interface LiveIceCandidateDoc {
  id: string;
  senderUid: string;
  senderRole: LivePeerRole;
  callGeneration: number;
  candidateJson: string;
  createdAt?: unknown;
}

export interface LiveMessageDoc {
  id: string;
  senderUid: string;
  senderName: string;
  senderRole: LiveSenderRole;
  text: string;
  createdAt?: unknown;
}

export interface WhiteboardStrokeDoc {
  id: string;
  senderUid: string;
  color: string;
  width: number;
  pointsCsv: string;
  boardVersion: number;
  createdAt?: unknown;
}

export const WEBRTC_ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
  ],
};

function makeSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function ensureLiveRoom(params: {
  bookingId: string;
  studentUid: string;
  teacherUid: string;
  roomCode: string;
  role: LivePeerRole;
}): Promise<LiveRoomDoc> {
  const roomRef = doc(db, 'live_rooms', params.bookingId);
  try {
    const snap = await getDoc(roomRef);
    if (!snap.exists()) {
      const initial: Omit<LiveRoomDoc, 'updatedAt'> = {
        bookingId: params.bookingId,
        studentUid: params.studentUid,
        teacherUid: params.teacherUid,
        roomCode: params.roomCode.slice(0, 60),
        status: 'waiting',
        hostOnline: params.role === 'host',
        guestOnline: params.role === 'guest',
        whiteboardVersion: 0,
        callGeneration: 1,
      };
      await setDoc(roomRef, {
        ...initial,
        updatedAt: serverTimestamp(),
      });
      return initial;
    }
    const existing = snap.data() as LiveRoomDoc;
    await updateDoc(roomRef, {
      ...(params.role === 'host' ? { hostOnline: true } : { guestOnline: true }),
      updatedAt: serverTimestamp(),
    });
    return existing;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `live_rooms/${params.bookingId}`);
  }
}

export async function setLiveRoomPresence(
  bookingId: string,
  role: LivePeerRole,
  online: boolean,
  status?: LiveRoomStatus
): Promise<void> {
  const roomRef = doc(db, 'live_rooms', bookingId);
  try {
    await updateDoc(roomRef, {
      ...(role === 'host' ? { hostOnline: online } : { guestOnline: online }),
      ...(status ? { status } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal on teardown
  }
}

export async function publishOffer(params: {
  bookingId: string;
  uid: string;
  offer: RTCSessionDescriptionInit;
  callGeneration: number;
}): Promise<void> {
  const roomRef = doc(db, 'live_rooms', params.bookingId);
  try {
    await updateDoc(roomRef, {
      offerSdp: JSON.stringify(params.offer).slice(0, 20000),
      offerByUid: params.uid,
      answerSdp: '',
      answerByUid: '',
      status: 'waiting',
      callGeneration: params.callGeneration,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `live_rooms/${params.bookingId}`);
  }
}

export async function publishAnswer(params: {
  bookingId: string;
  uid: string;
  answer: RTCSessionDescriptionInit;
}): Promise<void> {
  const roomRef = doc(db, 'live_rooms', params.bookingId);
  try {
    await updateDoc(roomRef, {
      answerSdp: JSON.stringify(params.answer).slice(0, 20000),
      answerByUid: params.uid,
      status: 'live',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `live_rooms/${params.bookingId}`);
  }
}

export async function saveSharedSessionNotes(bookingId: string, notes: string): Promise<void> {
  const roomRef = doc(db, 'live_rooms', bookingId);
  try {
    await updateDoc(roomRef, {
      sessionNotes: notes.slice(0, 4000),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal background save
  }
}

export async function bumpWhiteboardVersion(bookingId: string, nextVersion: number): Promise<void> {
  const roomRef = doc(db, 'live_rooms', bookingId);
  try {
    await updateDoc(roomRef, {
      whiteboardVersion: Math.min(10000, Math.max(0, Math.round(nextVersion))),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `live_rooms/${bookingId}`);
  }
}

export function subscribeLiveRoom(
  bookingId: string,
  onData: (room: LiveRoomDoc | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const roomRef = doc(db, 'live_rooms', bookingId);
  return onSnapshot(
    roomRef,
    (snap) => {
      onData(snap.exists() ? (snap.data() as LiveRoomDoc) : null);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function addIceCandidateDoc(params: {
  bookingId: string;
  senderUid: string;
  senderRole: LivePeerRole;
  callGeneration: number;
  candidate: RTCIceCandidateInit;
}): Promise<void> {
  const id = makeSafeDocId('ice');
  const candidateJson = JSON.stringify(params.candidate).slice(0, 4000);
  try {
    await setDoc(doc(db, 'live_rooms', params.bookingId, 'candidates', id), {
      id,
      senderUid: params.senderUid,
      senderRole: params.senderRole,
      callGeneration: params.callGeneration,
      candidateJson,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Individual ICE candidate failures are non-fatal
  }
}

export async function clearIceCandidates(bookingId: string): Promise<void> {
  try {
    const snap = await getDocs(
      query(collection(db, 'live_rooms', bookingId, 'candidates'), limit(120))
    );
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref).catch(() => undefined)));
  } catch {
    // Non-fatal cleanup
  }
}

export function subscribeIceCandidates(
  bookingId: string,
  callGeneration: number,
  onCandidate: (cand: LiveIceCandidateDoc) => void
): Unsubscribe {
  const q = query(
    collection(db, 'live_rooms', bookingId, 'candidates'),
    where('callGeneration', '==', callGeneration),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      for (const change of snap.docChanges()) {
        if (change.type === 'added') {
          onCandidate(change.doc.data() as LiveIceCandidateDoc);
        }
      }
    },
    () => {
      // ignore transient listener errors during teardown
    }
  );
}

export async function sendLiveMessage(params: {
  bookingId: string;
  senderUid: string;
  senderName: string;
  senderRole: LiveSenderRole;
  text: string;
}): Promise<void> {
  const cleanText = params.text.trim().slice(0, 800);
  if (!cleanText) return;
  const id = makeSafeDocId('msg');
  try {
    await setDoc(doc(db, 'live_rooms', params.bookingId, 'messages', id), {
      id,
      senderUid: params.senderUid,
      senderName: (params.senderName.trim() || 'Participant').slice(0, 120),
      senderRole: params.senderRole,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `live_rooms/${params.bookingId}/messages/${id}`);
  }
}

export function subscribeLiveMessages(
  bookingId: string,
  onMessages: (msgs: LiveMessageDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'live_rooms', bookingId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      onMessages(snap.docs.map((d) => d.data() as LiveMessageDoc));
    },
    () => {
      // ignore listener errors during teardown
    }
  );
}

export async function addWhiteboardStroke(params: {
  bookingId: string;
  senderUid: string;
  color: string;
  width: number;
  pointsCsv: string;
  boardVersion: number;
}): Promise<void> {
  const cleanPoints = params.pointsCsv.trim().slice(0, 8000);
  if (cleanPoints.length < 3) return;
  const id = makeSafeDocId('str');
  const safeColor = /^#[0-9a-fA-F]{3,8}$/.test(params.color) ? params.color : '#14243A';
  try {
    await setDoc(doc(db, 'live_rooms', params.bookingId, 'strokes', id), {
      id,
      senderUid: params.senderUid,
      color: safeColor,
      width: Math.min(24, Math.max(1, Math.round(params.width))),
      pointsCsv: cleanPoints,
      boardVersion: Math.min(10000, Math.max(0, Math.round(params.boardVersion))),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal stroke sync error
  }
}

export function subscribeWhiteboardStrokes(
  bookingId: string,
  boardVersion: number,
  onStrokes: (strokes: WhiteboardStrokeDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'live_rooms', bookingId, 'strokes'),
    where('boardVersion', '==', boardVersion),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      onStrokes(snap.docs.map((d) => d.data() as WhiteboardStrokeDoc));
    },
    () => {
      // ignore listener errors during teardown
    }
  );
}
