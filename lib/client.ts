// Browser-only helpers shared by the client components.

export const STATUS_ID = "page-status";
export const PALETTE_ID = "command-palette";

// Single polite live region lives in app/layout.tsx.
export function announce(message: string) {
  const el = document.getElementById(STATUS_ID);
  if (!el) return;
  el.textContent = "";
  requestAnimationFrame(() => {
    el.textContent = message;
  });
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Native <dialog> hands focus back to its opener on close; for in-page
// navigation we want focus to land on the section the user jumped to.
export function goToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  history.replaceState(null, "", `#${id}`);
  requestAnimationFrame(() => {
    target.scrollIntoView();
    target.focus({ preventScroll: true });
  });
}
