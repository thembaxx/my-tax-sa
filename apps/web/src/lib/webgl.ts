export function supportsWebGL() {
  if (typeof window === "undefined") return false;
  try {
    if (!("WebGLRenderingContext" in window)) return false;
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function wantsFallback() {
  if (typeof location === "undefined") return false;
  return new URLSearchParams(location.search).has("2d");
}
