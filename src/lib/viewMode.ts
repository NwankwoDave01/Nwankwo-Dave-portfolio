export type ViewMode = "3d" | "light";

const KEY = "portfolio-view";

type Nav = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

const hasFastWebGL = () => {
  try {
    const gl = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
};

/** Picks the light version for weak phones, slow data and people who turned motion off. */
export const detectViewMode = (): ViewMode => {
  const asked = new URLSearchParams(window.location.search).get("view");
  if (asked === "3d" || asked === "light") return asked;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "3d" || saved === "light") return saved;
  } catch {
    /* storage can be blocked */
  }
  const nav = navigator as Nav;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "light";
  if (nav.connection?.saveData || /2g|3g/.test(nav.connection?.effectiveType ?? "")) return "light";
  if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return "light";
  return hasFastWebGL() ? "3d" : "light";
};

export const saveViewMode = (mode: ViewMode) => {
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    /* the choice just lasts for this visit */
  }
};
