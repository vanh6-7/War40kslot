import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ViewportScaler } from './components/ViewportScaler';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Lỗi không xác định khi khởi tạo trò chơi.',
    };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh w-full items-center justify-center bg-[#0B0908] p-6 text-[#EFE5D1]">
          <div className="w-full max-w-md rounded-xl border border-[#C99A3B]/50 bg-[#16120F] p-6 text-center shadow-2xl">
            <h1 className="font-display text-xl font-bold text-[#E8BC5A] mb-2">
              Thánh Cơ 40K
            </h1>
            <p className="text-sm text-[#C7BEB0] mb-3">
              Thần Máy Cogitator gặp sự cố hiển thị đột ngột. Hãy khởi động lại nghi thức để tiếp tục chiến dịch.
            </p>
            <p className="mb-5 rounded-lg bg-[#0B0908] px-3 py-2 font-mono-num text-xs text-[#FCA5A5] break-words">
              {this.state.message}
            </p>
            <button
              onClick={this.handleReload}
              className="rounded-lg bg-[#B91C1C] border border-[#D9A441]/60 px-5 py-2.5 text-sm font-bold text-[#FEF3C7] hover:bg-[#DC2626] cursor-pointer"
            >
              Khởi Động Lại Thần Máy
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (rootElement) {
  rootElement.setAttribute('data-mounted', '1');
  createRoot(rootElement).render(
    <AppErrorBoundary>
      <ViewportScaler>
        <App />
      </ViewportScaler>
    </AppErrorBoundary>
  );
}
