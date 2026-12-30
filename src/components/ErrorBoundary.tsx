import { Component, type ErrorInfo, type ReactNode } from 'react';
import { parseFirestoreErrorMessage } from '@/src/lib/firebase';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
  isChunkError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, message: '', isChunkError: false };

  public static getDerivedStateFromError(error: Error): State {
    const raw = error.message || 'An unexpected error occurred.';
    const isChunkError =
      raw.includes('Failed to fetch dynamically imported module') ||
      raw.includes('Importing a module script failed') ||
      raw.includes('Loading chunk') ||
      raw.includes('ChunkLoadError');
    return {
      hasError: true,
      isChunkError,
      message: isChunkError
        ? 'تم تحديث المنصة أو إعادة تشغيل الخادم. يرجى تحديث الصفحة للمتابعة — The app was updated. Please reload to continue.'
        : parseFirestoreErrorMessage(raw),
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Academy ErrorBoundary caught error:', error, info);
  }

  private handleReload = () => {
    try {
      Object.keys(sessionStorage).forEach((k) => {
        if (k.startsWith('abc_chunk_reload_')) sessionStorage.removeItem(k);
      });
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-academy-canvas flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-academy-surface border border-academy-border rounded-xl p-8 space-y-4 text-center">
            <h1 className="text-xl font-semibold text-academy-navy">
              {this.state.isChunkError ? 'تحديث الصفحة مطلوب · Reload needed' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-academy-muted leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-academy-navy text-white text-sm font-medium hover:bg-academy-navy-light transition cursor-pointer"
            >
              {this.state.isChunkError ? 'تحديث الصفحة · Reload' : 'Reload Academy'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
