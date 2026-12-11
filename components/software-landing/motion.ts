let motionPromise: ReturnType<typeof createMotionLoader> | undefined;

async function createMotionLoader() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);

  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}

/** Carga GSAP sólo en cliente y evita registrar los plugins más de una vez. */
export function loadMotion() {
  motionPromise ??= createMotionLoader();
  return motionPromise;
}
