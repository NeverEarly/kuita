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
      const text = t.ui.update;
      toasts.show(text.available, RefreshCw, {
        sticky: true,
        actions: [
          { label: text.later, muted: true },
          {
            label: text.reload,
            onClick: () => {
              void update(true);
            },
          },
        ],
      });
    },
    onRegisterError(error: unknown) {
      console.error(error);
    },
  });
}
