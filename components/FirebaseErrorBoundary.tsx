'use client';

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let friendly = 'Unable to sync with your author workspace right now.';
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
      };
      if (parsed.error?.toLowerCase().includes('quota exceeded')) {
        friendly =
          'Daily Firestore usage quota has been reached. Quota resets automatically the next day.';
      } else if (parsed.error?.toLowerCase().includes('permission')) {
        friendly =
          'Your account does not have permission for this workspace action. Please sign in again with a verified Google account.';
      }
    } catch {
      if (error.message) {
        friendly = error.message;
      }
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error) {
    console.error('Author Dashboard boundary caught error:', error);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="glass-surface mx-auto my-12 max-w-xl rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-serif text-xl font-semibold text-slate-950 dark:text-slate-50">
                Workspace synchronization interrupted
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {this.state.message}
              </p>
              <button
                type="button"
                onClick={this.handleReset}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B3B5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132B42] dark:bg-slate-100 dark:text-slate-950"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try again</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
