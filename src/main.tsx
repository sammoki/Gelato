import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface BoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, message: error.message || 'Render error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Presentation render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-screen flex-col items-center justify-center bg-[#F3EFE7] px-6 text-center text-[#30251F]"
        >
          <p className="font-en-sans text-xs tracking-[0.2em] text-[#A99B89]">
            ATELIER GELATO
          </p>
          <h1 className="mt-3 text-xl font-semibold">
            خطا در بارگذاری نمای تعاملی
          </h1>
          <p className="mt-2 max-w-md text-xs leading-6 text-[#242321]/75">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 cursor-pointer rounded-sm bg-[#30251F] px-5 py-2 text-xs text-[#F3EFE7]"
          >
            بارگذاری مجدد
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
