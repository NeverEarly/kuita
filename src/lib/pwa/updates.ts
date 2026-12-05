import { RefreshCw } from "@lucide/svelte";
import { registerSW } from "virtual:pwa-register";
import { toasts } from "$lib/components/overlay/toasts.svelte";
import { t } from "$lib/i18n";

/**
 * Registers the service worker that keeps Kuita usable offline after the first visit.
 * A new version waits until the user reloads (U33), so an open form is never cut off.
 */
export function registerServiceWorker(): void {
  const update = registerSW({
    onNeedRefresh() {
      toasts.offer(t.ui.update.available, RefreshCw, {
        label: t.ui.update.reload,
        onClick: () => {
          void update();
        },
      });
    },
    onRegisteredSW(_url: string, registration: ServiceWorkerRegistration | undefined) {
      if (!registration) return;
      // An installed app is mostly resumed, not reloaded, so look for a new version then too.
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible" || !navigator.onLine) return;
        registration.update().catch((error: unknown) => {
          console.error(error);
        });
      });
    },
    onRegisterError(error: unknown) {
      console.error(error);
    },
  });
}
