import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('FlowPay UI error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 text-white">
          <div className="max-w-md rounded-3xl border border-white/10 bg-white/10 p-8 text-center">
            <h2 className="text-2xl font-black tracking-tighter">Something went wrong</h2>
            <p className="mt-3 text-sm text-slate-300">The interface hit an unexpected error. Please refresh and try again.</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
