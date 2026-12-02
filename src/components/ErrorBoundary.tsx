import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'ያልተጠበቀ ስህተት ተፈጥሯል።',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h1 className="text-base font-semibold">
                የመተግበሪያው ውሂብ ሲጫን ስህተት ተፈጥሯል
              </h1>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              እባክዎ ገጹን እንደገና ይጫኑ። ችግሩ ከቀጠለ የFirebase ፈቃድ ወይም የአውታረ መረብ ግንኙነትዎን ያረጋግጡ።
            </p>
            <pre className="text-[11px] font-mono bg-slate-100 border border-slate-200 rounded-lg p-3 overflow-x-auto text-slate-700">
              {this.state.errorMessage}
            </pre>
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[44px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>ገጹን እንደገና ጫን</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
