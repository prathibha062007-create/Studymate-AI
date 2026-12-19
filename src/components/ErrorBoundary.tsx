import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Something unexpected happened.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          friendly = `Database access issue (${parsed.operationType}): ${parsed.error}`;
        }
      } catch {
        // Keep raw message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F6FC] dark:bg-[#0D101D] p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#E4E1F5] dark:border-[#242842] bg-white dark:bg-[#141729] p-6 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold text-[#17162B] dark:text-white">
              We ran into an unexpected error
            </h2>
            <p className="mt-2 text-sm text-[#5B5B78] dark:text-[#A3A8C3] break-words">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#5B4DF0] px-4 py-2 text-sm font-medium text-white hover:bg-[#4B3DE0] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              Reload StudyMate AI
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
