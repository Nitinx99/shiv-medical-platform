import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed?.error) friendly = parsed.error;
      } catch {
        // Plain message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f5f3fa] dark:bg-[#11101a] p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-2xl p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-[#171422] dark:text-[#f2f0f8]">
              Something went wrong
            </h2>
            <p className="text-sm text-[#565269] dark:text-[#b7b3c9] mt-2 break-words">
              {friendly}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5425a8] text-white text-sm font-medium hover:bg-[#451c8f] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
