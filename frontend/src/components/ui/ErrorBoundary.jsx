import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected render error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-paper text-ink flex items-center justify-center p-4">
          <div className="paper-card max-w-md w-full p-6 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-orange-deep mx-auto" />
            <h1 className="font-serif text-xl font-bold text-ink">
              Something went wrong
            </h1>
            <p className="text-xs text-muted">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-leaf text-white font-semibold text-sm inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload SantraScan</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
