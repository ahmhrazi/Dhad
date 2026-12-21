/**
 * Isolated External Service Adapters (TS-001 Section 13)
 * Each integration sits behind a clean interface so production providers
 * (Zoom/LiveKit/Daily, Stripe/Tap/Paddle, Resend/SES, GCS/S3) can be swapped
 * without modifying booking, curriculum, or billing workflows.
 *
 * Current runtime status: SANDBOX ADAPTER (no live charges or external video calls).
 */

export interface VideoMeeting {
  meetingId: string;
  roomCode: string;
  joinUrl: string;
  provider: 'sandbox_adapter';
  status: 'scheduled' | 'live' | 'ended';
}

export interface VideoProvider {
  createMeeting(bookingId: string, lessonTitle: string): VideoMeeting;
  generateJoinUrl(roomCode: string, displayName: string): string;
}

export const videoProvider: VideoProvider = {
  createMeeting(bookingId, _lessonTitle) {
    const clean = bookingId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase();
    const roomCode = `GAA-${clean || 'ROOM'}`;
    return {
      meetingId: `sbx_vid_${clean.toLowerCase()}`,
      roomCode,
      joinUrl: `#classroom/${roomCode}`,
      provider: 'sandbox_adapter',
      status: 'scheduled',
    };
  },
  generateJoinUrl(roomCode, displayName) {
    return `#classroom/${roomCode}?participant=${encodeURIComponent(displayName)}`;
  },
};

export interface PaymentConfirmation {
  provider: 'sandbox_adapter';
  transactionRef: string;
  verifiedAtIso: string;
  mode: 'sandbox';
}

export interface PaymentProvider {
  confirmSandboxPayment(orderId: string, amountUsd: number): Promise<PaymentConfirmation>;
}

export const paymentProvider: PaymentProvider = {
  async confirmSandboxPayment(orderId, _amountUsd) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    const suffix = orderId.slice(-6).toUpperCase();
    return {
      provider: 'sandbox_adapter',
      transactionRef: `SBX-TX-${suffix}`,
      verifiedAtIso: new Date().toISOString(),
      mode: 'sandbox',
    };
  },
};

export interface EmailMessage {
  to: string;
  subject: string;
  template: 'welcome' | 'booking_confirmed' | 'assignment_graded' | 'receipt';
}

export interface EmailProvider {
  queueNotificationEmail(msg: EmailMessage): { queued: true; provider: 'sandbox_adapter'; ref: string };
}

export const emailProvider: EmailProvider = {
  queueNotificationEmail(msg) {
    return {
      queued: true,
      provider: 'sandbox_adapter',
      ref: `SBX-MAIL-${msg.template.toUpperCase()}-${Date.now().toString().slice(-5)}`,
    };
  },
};

export interface StorageProvider {
  validateAsset(file: { name: string; sizeBytes: number; mimeType: string }): {
    allowed: boolean;
    reason?: string;
  };
}

export const storageProvider: StorageProvider = {
  validateAsset(file) {
    const maxBytes = 10 * 1024 * 1024;
    const allowedMime = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/wav'];
    if (file.sizeBytes > maxBytes) {
      return { allowed: false, reason: 'File exceeds 10 MB academy upload policy.' };
    }
    if (!allowedMime.includes(file.mimeType)) {
      return { allowed: false, reason: 'Unsupported file type.' };
    }
    return { allowed: true };
  },
};
