type DataLayerWindow = Window & {
  dataLayer?: Array<Record<string, unknown>>;
  __pdrLastDemo?: Record<string, string>;
};

export function pushDataLayer(
  event: string,
  payload: Record<string, unknown> = {},
): void {
  if (typeof window === "undefined") return;
  const win = window as DataLayerWindow;
  win.dataLayer = win.dataLayer || [];
  win.dataLayer.push({ event, ...payload });
}

export function setLastDemo(slug: string, demoId: string): void {
  if (typeof window === "undefined") return;
  const win = window as DataLayerWindow;
  win.__pdrLastDemo = { ...(win.__pdrLastDemo ?? {}), [slug]: demoId };
  try {
    window.sessionStorage.setItem(`pdr:last-demo:${slug}`, demoId);
  } catch {
    // sessionStorage puede no estar disponible en contextos restringidos.
  }
}

export function getLastDemo(slug: string): string | undefined {
  if (typeof window === "undefined") return undefined;
  const win = window as DataLayerWindow;
  const fromMemory = win.__pdrLastDemo?.[slug];
  if (fromMemory) return fromMemory;
  try {
    return window.sessionStorage.getItem(`pdr:last-demo:${slug}`) ?? undefined;
  } catch {
    return undefined;
  }
}
