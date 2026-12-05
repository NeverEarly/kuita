import type { Component } from "svelte";

export interface ToastAction {
  label: string;
  /** Muted actions dismiss; the others do something. */
  muted?: boolean;
  onClick?: () => void;
}

export interface Toast {
  id: number;
  text: string;
  icon: Component;
  actions: ToastAction[];
  /** Stays until an action is pressed. */
  sticky: boolean;
}

const DURATION_MS = 3600;
const DURATION_WITH_ACTIONS_MS = 6000;

let nextId = 0;

/** Short notices at the bottom of the screen (U18, U31, U33). */
class Toasts {
  items = $state<Toast[]>([]);

  show(
    text: string,
    icon: Component,
    options: { actions?: ToastAction[]; sticky?: boolean } = {},
  ): void {
    const { actions = [], sticky = false } = options;
    const id = nextId++;
    this.items.push({ id, text, icon, actions, sticky });
    if (!sticky) {
      setTimeout(
        () => {
          this.dismiss(id);
        },
        actions.length ? DURATION_WITH_ACTIONS_MS : DURATION_MS,
      );
    }
  }

  dismiss(id: number): void {
    this.items = this.items.filter((toast) => toast.id !== id);
  }
}

export const toasts = new Toasts();
