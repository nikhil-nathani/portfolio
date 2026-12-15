// Browser-only helpers shared by the client components.

export const STATUS_ID = "page-status";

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
