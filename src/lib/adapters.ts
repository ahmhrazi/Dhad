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
  provider: 'in_platform_webrtc';
  status: 'scheduled' | 'live' | 'ended';
}

export interface VideoProvider {
  createMeeting(bookingId: string, lessonTitle: string): VideoMeeting;
  generateJoinUrl(roomCode: string, displayName: string, lang?: 'en' | 'ar'): string;
  generateEmbedUrl(roomCode: string, displayName: string, lang?: 'en' | 'ar'): string;
  getDomain(): string;
  canEmbed(): boolean;
}

function getPlatformOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://arabicbestclass.academy';
}

export const videoProvider: VideoProvider = {
  getDomain() {
    return getPlatformOrigin();
  },
  canEmbed() {
    return true;
  },
  createMeeting(bookingId, _lessonTitle) {
    const clean = bookingId.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase();
    const roomCode = `ABC-${clean || 'LIVE'}`;
    return {
      meetingId: `abc_${(clean || 'live').toLowerCase()}`,
      roomCode,
      joinUrl: `${getPlatformOrigin()}/?room=${encodeURIComponent(roomCode)}`,
      provider: 'in_platform_webrtc',
      status: 'scheduled',
    };
  },
  generateJoinUrl(roomCode, _displayName, _lang = 'ar') {
    return `${getPlatformOrigin()}/?room=${encodeURIComponent(roomCode)}`;
  },
  generateEmbedUrl(roomCode, _displayName, _lang = 'ar') {
    return `${getPlatformOrigin()}/?room=${encodeURIComponent(roomCode)}`;
  },
};

export interface PaymentGatewayStatusResult {
  onlineConfigured: boolean;
  provider: 'stripe' | 'not_configured';
  mode: 'live' | 'test' | 'unconfigured';
  webhookConfigured: boolean;
  supportedGateways: Array<{ id: string; label: string; status: 'ready_adapter' | 'pluggable' }>;
}

export interface OnlineCheckoutResult {
  configured: boolean;
  provider: 'stripe' | 'not_configured';
  mode: 'live' | 'test' | 'unconfigured';
  sessionId?: string;
  checkoutUrl?: string;
  authoritativeTotalUsd?: number;
  error?: string;
}

export interface OnlineVerifyResult {
  verified: boolean;
  provider: 'stripe' | 'not_configured';
  mode: 'live' | 'test' | 'unconfigured';
  paymentStatus?: string;
  paymentRef?: string;
  amountTotalUsd?: number;
  error?: string;
}

export interface PaymentConfirmation {
  provider: 'sandbox_adapter';
  transactionRef: string;
  verifiedAtIso: string;
  mode: 'sandbox';
}

export interface PaymentProvider {
  confirmSandboxPayment(orderId: string, amountUsd: number): Promise<PaymentConfirmation>;
  getGatewayStatus(idToken: string): Promise<PaymentGatewayStatusResult>;
  createOnlineCheckout(params: {
    idToken: string;
    orderId: string;
    orderNumber: string;
    studentUid: string;
    planId: string;
    couponCode?: string;
    lang: 'ar' | 'en';
  }): Promise<OnlineCheckoutResult>;
  verifyOnlineSession(params: {
    idToken: string;
    orderId: string;
    sessionId: string;
  }): Promise<OnlineVerifyResult>;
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
  async getGatewayStatus(idToken) {
    const res = await fetch('/api/payments/status', {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!res.ok) {
      throw new Error('Could not check payment gateway status.');
    }
    return (await res.json()) as PaymentGatewayStatusResult;
  },
  async createOnlineCheckout(params) {
    const { idToken, ...payload } = params;
    const res = await fetch('/api/payments/create-checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(payload),
    });
    const body = (await res.json().catch(() => ({}))) as OnlineCheckoutResult;
    if (!res.ok && !body.error) {
      return {
        configured: Boolean(body.configured),
        provider: body.provider === 'stripe' ? 'stripe' : 'not_configured',
        mode: body.mode || 'unconfigured',
        error: 'Could not initialize online checkout.',
      };
    }
    return body;
  },
  async verifyOnlineSession(params) {
    const { idToken, ...payload } = params;
    const res = await fetch('/api/payments/verify-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(payload),
    });
    return (await res.json().catch(() => ({
      verified: false,
      provider: 'not_configured',
      mode: 'unconfigured',
      error: 'Could not verify payment session.',
    }))) as OnlineVerifyResult;
  },
};

export interface EmailMessage {
  template:
    | 'welcome'
    | 'booking_confirmed'
    | 'assignment_graded'
    | 'receipt'
    | 'role_request_received'
    | 'role_request_status'
    | 'payment_status'
    | 'test';
  lang?: 'ar' | 'en';
  idToken?: string;
  recipientEmail?: string;
  recipientName?: string;
  lessonTitle?: string;
  teacherName?: string;
  startAtIso?: string;
  roomUrl?: string;
  planName?: string;
  orderNumber?: string;
  totalUsd?: number;
  paymentMethod?: 'online_card' | 'bank_transfer' | 'sandbox';
  paymentRef?: string;
  assignmentTitle?: string;
  grade?: number;
  requestedRoleLabel?: string;
  decision?: 'approved' | 'rejected';
  adminNote?: string;
}

export interface EmailSendResult {
  sent: boolean;
  queued: boolean;
  provider: 'resend' | 'sandbox_adapter';
  ref?: string;
  reason?: string;
  error?: string;
}

export interface EmailStatusResult {
  configured: boolean;
  provider: 'resend' | 'not_configured';
  fromAddress: string;
  usingTestingSender: boolean;
}

export interface EmailProvider {
  sendNotificationEmail(msg: EmailMessage): Promise<EmailSendResult>;
  getStatus(idToken: string): Promise<EmailStatusResult>;
}

export const emailProvider: EmailProvider = {
  async sendNotificationEmail(msg) {
    const fallbackRef = `SBX-MAIL-${msg.template.toUpperCase()}-${Date.now().toString().slice(-5)}`;
    if (!msg.idToken) {
      return {
        sent: false,
        queued: true,
        provider: 'sandbox_adapter',
        ref: fallbackRef,
        reason: 'Missing auth token',
      };
    }

    try {
      const { idToken, ...payload } = msg;
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          ...payload,
          lang: payload.lang || 'ar',
        }),
      });
      const body = (await res.json().catch(() => ({}))) as Partial<EmailSendResult>;
      if (!res.ok) {
        return {
          sent: false,
          queued: false,
          provider: 'resend',
          error: body.error || 'Could not send email.',
        };
      }
      return {
        sent: Boolean(body.sent),
        queued: Boolean(body.queued),
        provider: body.provider === 'resend' ? 'resend' : 'sandbox_adapter',
        ref: body.ref || fallbackRef,
        reason: body.reason,
      };
    } catch {
      return {
        sent: false,
        queued: true,
        provider: 'sandbox_adapter',
        ref: fallbackRef,
        reason: 'Network unavailable',
      };
    }
  },
  async getStatus(idToken) {
    const res = await fetch('/api/email/status', {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    if (!res.ok) {
      throw new Error('Could not check email service status.');
    }
    return (await res.json()) as EmailStatusResult;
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
    const allowedMime = [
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
    if (file.sizeBytes > maxBytes) {
      return { allowed: false, reason: 'File exceeds 10 MB academy upload policy.' };
    }
    if (!allowedMime.includes(file.mimeType)) {
      return { allowed: false, reason: 'Unsupported file type.' };
    }
    return { allowed: true };
  },
};
