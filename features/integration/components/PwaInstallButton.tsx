"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SmartphoneIcon } from "@/features/integration/components/Icons";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function subscribeStandalone(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", callback);
  window.addEventListener("appinstalled", callback);
  return () => {
    media.removeEventListener("change", callback);
    window.removeEventListener("appinstalled", callback);
  };
}

function getStandaloneSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches;
}

export function PwaInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installedNow, setInstalledNow] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    () => false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || isStandalone) return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setInstalledNow(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, [isStandalone]);

  if (isStandalone || installedNow) return null;

  async function handleClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      if (result.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowGuide((prev) => !prev);
  }

  return (
    <div className="pwa-install-wrap">
      <button
        type="button"
        className="secondary-button pwa-install-btn"
        onClick={handleClick}
        aria-expanded={deferredPrompt ? undefined : showGuide}
      >
        <SmartphoneIcon size={14} />
        <span>앱 설치</span>
      </button>
      {showGuide && !deferredPrompt ? (
        <div className="pwa-install-popover" role="status">
          <strong>홈 화면에 추가하기</strong>
          <p>
            브라우저 메뉴(공유 또는 설정)에서 &lsquo;홈 화면에 추가&rsquo; 또는 &lsquo;앱 설치&rsquo;를 선택해 앱처럼 실행하세요.
          </p>
        </div>
      ) : null}
    </div>
  );
}
