import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-amber-500/45 bg-[#1B140E]/92 px-4 py-2.5 text-sm font-medium text-amber-200 transition-colors duration-150 hover:border-amber-300/85 hover:bg-amber-950/75 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap shrink-0"
        title="Cài đặt Thánh Cơ 40K thành ứng dụng riêng trên thiết bị (chơi ngoại tuyến)"
      >
        <Download className="h-4 w-4 text-amber-300" />
        <span>Cài App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-amber-500/45 bg-[#1B140E]/92 px-4 py-2.5 text-sm font-medium text-amber-200 transition-colors duration-150 hover:border-amber-300/85 hover:bg-amber-950/75 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4 text-amber-300" />
          <span>Cài App</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-xl border border-amber-500/40 bg-[#15110E] p-5 text-left text-stone-200 shadow-2xl">
              <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
                <h3 className="font-display text-base font-bold text-amber-200">
                  Cài đặt lên iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded p-1 text-stone-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone-300">
                1. Nhấn nút <strong>Chia sẻ (Share)</strong> trên thanh công cụ Safari.
                <br />
                2. Cuộn xuống và chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-lg border border-amber-500/40 bg-amber-500/20 py-2 text-sm font-semibold text-amber-100 hover:bg-amber-500/30 cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
