import { editor, type EditorDraft } from "$lib/editor/editor.svelte";
import { reminder } from "$lib/export/reminder.svelte";
import { installHint } from "$lib/pwa/install-hint.svelte";
import { Database } from "./db";
import { diffHistory } from "./history-diff";

/** Draft writes wait for a pause in typing (U20). */
const DRAFT_DELAY_MS = 300;

export type StorageProblem = "unavailable" | "writeFailed";

/**
 * Loads what earlier visits saved into the editor, then keeps history, settings, the draft,
 * the export reminder, and the install hint saved as they change. Without IndexedDB the app still works, in memory only.
 */
export async function startStorage(report: (problem: StorageProblem) => void): Promise<void> {
  let db: Database;
  try {
    db = await Database.open();
    const [history, settings, draft, reminderRecord, installHintShown] = await Promise.all([
      db.getReceipts(),
      db.getState("settings"),
      db.getState("draft"),
      db.getState("reminder"),
      db.getState("installHint"),
    ]);
    editor.restore({ history, settings, draft });
    reminder.restore(reminderRecord);
    // `appinstalled` may already have fired while the database was opening.
    installHint.shown ||= installHintShown ?? false;
  } catch (error) {
    console.error(error);
    report("unavailable");
    return;
  }

  // One notice per failure streak, not one per keystroke.
  let failing = false;
  const write = (task: Promise<void>): void => {
    task.then(
      () => (failing = false),
      (error: unknown) => {
        console.error(error);
        if (!failing) report("writeFailed");
        failing = true;
      },
    );
  };

  let pendingDraft: EditorDraft | null = null;
  const flushDraft = (): void => {
    if (!pendingDraft) return;
    write(db.setState("draft", pendingDraft));
    pendingDraft = null;
  };
  // The page may be closed before the delay ends.
  addEventListener("pagehide", flushDraft);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushDraft();
  });

  $effect.root(() => {
    $effect(() => {
      write(db.setState("settings", editor.toSettings()));
    });

    $effect(() => {
      write(db.setState("reminder", reminder.toRecord()));
    });

    $effect(() => {
      write(db.setState("installHint", installHint.shown));
    });

    let stored = editor.history;
    $effect(() => {
      const { put, remove } = diffHistory(stored, editor.history);
      stored = editor.history;
      if (!put.length && !remove.length) return;
      write(db.updateReceipts(put, remove));
      if (put.length) {
        requestPersistence().catch((error: unknown) => {
          console.error(error);
        });
      }
    });

    $effect(() => {
      pendingDraft = editor.toDraft();
      const timer = setTimeout(flushDraft, DRAFT_DELAY_MS);
      return () => {
        clearTimeout(timer);
      };
    });
  });
}

let persistenceRequested = false;

/**
 * Asks the browser not to evict site data (U31), once there is a saved receipt worth
 * keeping. Firefox shows a prompt; Chrome and Safari decide on their own.
 */
async function requestPersistence(): Promise<void> {
  if (persistenceRequested) return;
  persistenceRequested = true;
  // Missing outside secure contexts, e.g. a dev server opened by LAN address.
  const storage = navigator.storage as StorageManager | undefined;
  if (!storage || (await storage.persisted())) return;
  await storage.persist();
}
