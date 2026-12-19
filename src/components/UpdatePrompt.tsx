import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { Icon } from "./ui";

export function UpdatePrompt() {
  const [offlineReady, setOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const {
    updateServiceWorker,
  } = useRegisterSW({
    onOfflineReady() {
      setOfflineReady(true);
    },
    onNeedRefresh() {
      setNeedRefresh(true);
    },
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      // Check hourly while the tab is open; never reload mid-song silently.
      window.setInterval(
        () => {
          if (registration.installing || document.hidden) return;
          registration.update().catch(() => undefined);
        },
        60 * 60 * 1000,
      );
    },
  });

  useEffect(() => {
    if (!offlineReady) return;
    const t = window.setTimeout(() => setOfflineReady(false), 2500);
    return () => window.clearTimeout(t);
  }, [offlineReady]);

  if (!needRefresh && !offlineReady) return null;

  return (
    <div
      className="fixed inset-x-4 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.5rem)] z-50 mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-amber bg-panel px-4 py-3 shadow-2xl"
      role="alert"
    >
      <Icon name="refresh" size={22} className="shrink-0 text-amber" />
      <p className="min-w-0 flex-1 text-sm font-medium text-ink">
        {needRefresh ? "A new version is ready. Reload between songs — never mid-song." : "Ready to work offline."}
      </p>
      {needRefresh ? (
        <button
          type="button"
          onClick={() => void updateServiceWorker(true)}
          className="min-h-11 shrink-0 rounded-xl bg-amber px-4 font-semibold text-[#171203]"
        >
          Reload
        </button>
      ) : null}
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => {
          setNeedRefresh(false);
          setOfflineReady(false);
        }}
        className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-xl text-dim hover:bg-panel2 hover:text-ink"
      >
        <Icon name="x" size={20} />
      </button>
    </div>
  );
}
