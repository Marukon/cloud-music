import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { cn } from "@/utils/cn";

const DISMISS_KEY = "pwa-install-dismissed";

export function PwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    if (sessionStorage.getItem(DISMISS_KEY) === "1") return;

    const onBeforeInstallPrompt = (event: BeforeInstallPromptEvent) => {
      event.preventDefault();
      setDeferredPrompt(event);
      setVisible(true);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
      sessionStorage.removeItem(DISMISS_KEY);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (!visible || !deferredPrompt) return null;

  const handleInstall = async () => {
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  };

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  return (
    <div
      className={cn(
        "fixed right-4 bottom-20 z-50 flex items-center gap-2 rounded-lg",
        "bg-[#1a1a1a]/90 px-3 py-2 text-sm text-white shadow-lg backdrop-blur-sm",
        "xl:bottom-6",
      )}
    >
      <button
        type="button"
        className="flex items-center gap-1.5 hover:text-[var(--app-theme-color)]"
        onClick={handleInstall}
      >
        <Download size={16} />
        <span>安装到桌面</span>
      </button>
      <button
        type="button"
        className="text-white/50 hover:text-white/80 px-1"
        aria-label="关闭"
        onClick={handleDismiss}
      >
        ×
      </button>
    </div>
  );
}
