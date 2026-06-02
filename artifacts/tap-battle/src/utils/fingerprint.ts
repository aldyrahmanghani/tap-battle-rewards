export function generateDeviceFingerprint(): string {
  const nav = navigator;
  const components = [
    nav.userAgent,
    nav.language,
    screen.width + "x" + screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    nav.hardwareConcurrency ?? 0,
    (nav as Navigator & { deviceMemory?: number }).deviceMemory ?? 0,
  ].join("|");

  let hash = 0;
  for (let i = 0; i < components.length; i++) {
    const chr = components.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}
