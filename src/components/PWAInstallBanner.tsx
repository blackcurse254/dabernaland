import React, { useState, useEffect } from 'react';
import { Download, Share, PlusSquare, WifiOff, RefreshCw, X, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAStatusBarProps {
  compactTriggerOnly?: boolean;
}

export const PWAInstallModalGuide: React.FC<{
  isOpen: boolean;
  isIOS: boolean;
  onClose: () => void;
}> = ({ isOpen, isIOS, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full sm:max-w-sm card-3d rounded-t-3xl sm:rounded-3xl p-6 pb-safe border-t-2 sm:border border-amber-500/40 shadow-2xl text-right space-y-4">
        <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto sm:hidden -mt-2 mb-2" />
        <button
          onClick={onClose}
          className="absolute top-4 left-4 min-w-[44px] min-h-[44px] rounded-full bg-slate-800/80 text-slate-300 hover:text-white flex items-center justify-center"
          aria-label="بستن"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl ball-3d border border-amber-300 text-slate-950 flex items-center justify-center mx-auto shadow-lg">
          <Smartphone className="w-6 h-6" />
        </div>

        <div className="text-center space-y-1">
          <h3 className="text-base font-black text-white">نصب وب‌اپ دبرنا لند</h3>
          <p className="text-xs text-slate-300">
            برای اجرای سریع‌تر، تمام‌صفحه و بدون نوار مرورگر، وب‌اپ را به صفحه اصلی گوشی اضافه کنید:
          </p>
        </div>

        {isIOS ? (
          <ol className="space-y-2.5 text-xs text-slate-200 bg-[#080a0f] p-4 rounded-2xl border border-amber-500/25">
            <li className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 font-black flex items-center justify-center shrink-0">
                ۱
              </span>
              <span className="flex items-center gap-1.5 flex-wrap">
                در پایین مرورگر سافاری روی دکمه <Share className="w-4 h-4 text-sky-400 inline" /> <strong>Share</strong> بزنید.
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 font-black flex items-center justify-center shrink-0">
                ۲
              </span>
              <span className="flex items-center gap-1.5 flex-wrap">
                گزینه <PlusSquare className="w-4 h-4 text-amber-400 inline" /> <strong>Add to Home Screen</strong> را انتخاب کنید.
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 font-black flex items-center justify-center shrink-0">
                ۳
              </span>
              <span>در بالا دکمه <strong>Add</strong> را لمس کنید تا آیکون دبرنا لند نصب شود.</span>
            </li>
          </ol>
        ) : (
          <ol className="space-y-2.5 text-xs text-slate-200 bg-[#080a0f] p-4 rounded-2xl border border-amber-500/25">
            <li className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 font-black flex items-center justify-center shrink-0">
                ۱
              </span>
              <span>منوی سه نقطه مرورگر (Chrome / Edge) را در بالا یا پایین صفحه باز کنید.</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 font-black flex items-center justify-center shrink-0">
                ۲
              </span>
              <span>گزینه <strong>Install app</strong> یا <strong>Add to Home screen</strong> را انتخاب کنید.</span>
            </li>
          </ol>
        )}

        <button
          onClick={onClose}
          className="w-full h-11 rounded-xl btn-3d-gold text-slate-950 font-black text-xs"
        >
          متوجه شدم
        </button>
      </div>
    </div>
  );
};

export const PWAStatusNotices: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [updateWaiting, setUpdateWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    const onSwUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<ServiceWorker>;
      if (customEvent.detail) {
        setUpdateWaiting(customEvent.detail);
      }
    };
    window.addEventListener('pwa:update-available', onSwUpdate);
    return () => window.removeEventListener('pwa:update-available', onSwUpdate);
  }, []);

  const handleApplyUpdate = () => {
    if (updateWaiting) {
      updateWaiting.postMessage({ type: 'SKIP_WAITING' });
    }
    window.location.reload();
  };

  return (
    <>
      {!isOnline && (
        <div className="max-w-4xl mx-auto px-3 pt-2">
          <div className="px-3 py-2 rounded-xl bg-rose-950/90 border border-rose-500/50 text-rose-200 text-xs font-bold flex items-center justify-center gap-2 shadow-lg">
            <WifiOff className="w-4 h-4 text-rose-400 shrink-0" />
            <span>اتصال اینترنت قطع شده است — با برقراری اتصال، بازی‌ها به صورت خودکار همگام می‌شوند.</span>
          </div>
        </div>
      )}

      {updateWaiting && (
        <div className="max-w-4xl mx-auto px-3 pt-2">
          <div className="px-3 py-2 rounded-xl bg-[#1a1506] border border-amber-500/50 text-amber-200 text-xs font-bold flex items-center justify-between gap-2 shadow-lg">
            <span>نسخه جدید وب‌اپ دبرنا لند آماده است.</span>
            <button
              onClick={handleApplyUpdate}
              className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-black text-[11px] flex items-center gap-1 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>بروزرسانی</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const PWAInstallBanner: React.FC<PWAStatusBarProps> = ({ compactTriggerOnly = false }) => {
  const { canNativeInstall, isInstalled, isIOS, isBannerDismissed, promptInstall, dismissBanner } =
    usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) return null;

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === 'ios-guide' || result === 'manual-guide') {
      setShowGuideModal(true);
    }
  };

  if (compactTriggerOnly) {
    return (
      <>
        <button
          onClick={handleInstallClick}
          className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-[#FFE600] text-[11px] font-black flex items-center gap-1.5 shrink-0 active:scale-95 transition-all"
          title="نصب نسخه وب‌اپ (PWA)"
        >
          <Download className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden xs:inline sm:inline">نصب وب‌اپ</span>
        </button>
        <PWAInstallModalGuide
          isOpen={showGuideModal}
          isIOS={isIOS}
          onClose={() => setShowGuideModal(false)}
        />
      </>
    );
  }

  if (isBannerDismissed && !canNativeInstall) return null;

  return (
    <>
      <div className="rounded-2xl card-3d border border-amber-500/35 p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl ball-3d border border-amber-300 text-slate-950 flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black text-white truncate">
              نصب وب‌اپ اختصاصی دبرنا لند
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              اجرای سریع‌تر، تمام‌صفحه و دسترسی مستقیم از صفحه اصلی موبایل
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleInstallClick}
            className="min-h-[40px] px-3.5 rounded-xl btn-3d-gold text-slate-950 font-black text-xs flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>نصب</span>
          </button>
          <button
            onClick={dismissBanner}
            className="min-w-[36px] min-h-[36px] rounded-lg bg-slate-900/80 text-slate-400 hover:text-white flex items-center justify-center"
            aria-label="بستن پیشنهاد نصب"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <PWAInstallModalGuide
        isOpen={showGuideModal}
        isIOS={isIOS}
        onClose={() => setShowGuideModal(false)}
      />
    </>
  );
};
