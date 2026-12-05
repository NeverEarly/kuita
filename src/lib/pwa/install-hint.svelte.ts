import { Smartphone } from "@lucide/svelte";
import { standalone } from "$lib/components/media.svelte";
import { toasts } from "$lib/components/overlay/toasts.svelte";
import { t } from "$lib/i18n";

/** Chromium's install prompt; not in the DOM typings yet. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
}

/** iPadOS reports itself as a Mac, but Macs have no touch screen. */
const isIos = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

const isInstalled = (): boolean =>
  standalone.current || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/**
 * Suggests adding Kuita to the home screen (U31): an installed web app keeps its data
 * longer and opens offline. Shown once, after a receipt is saved, so the user already
 * has something worth keeping.
 */
class InstallHint {
  /**
   * Saved between visits so the hint is never repeated. Without IndexedDB it comes back
   * once per visit, like everything else that cannot be saved then.
   */
  shown = $state(false);
  #prompt: BeforeInstallPromptEvent | null = null;

  /** Must run at startup: Chromium fires the event once, early. */
  listen(): void {
    addEventListener("beforeinstallprompt", (event) => {
      // Keeps Chromium's own mini bar away; the hint comes after the first save instead.
      event.preventDefault();
      this.#prompt = event as BeforeInstallPromptEvent;
    });
    addEventListener("appinstalled", () => {
      this.#prompt = null;
      this.shown = true;
    });
  }

  /** Called after a new receipt is saved; does nothing where the browser cannot install. */
  offer(): void {
    if (this.shown || isInstalled()) return;
    const text = t.ui.install;
    const prompt = this.#prompt;
    if (prompt) {
      toasts.offer(text.hint, Smartphone, {
        label: text.install,
        onClick: () => {
          this.#prompt = null;
          // Rejects if the browser has already used or dropped the event.
          prompt.prompt().catch((error: unknown) => {
            console.error(error);
          });
        },
      });
    } else if (isIos()) {
      // Safari has no install prompt, only the Share menu.
      toasts.show(text.iosHint, Smartphone, {
        sticky: true,
        actions: [{ label: text.ok, muted: true }],
      });
    } else {
      return;
    }
    this.shown = true;
  }
}

export const installHint = new InstallHint();
