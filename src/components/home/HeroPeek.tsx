"use client";
import { useEffect, useRef } from "react";

/** Hausi peeks over the hero line and follows the cursor, like GitHub's Mona. */
export default function HeroPeek() {
  const ref = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const peek = ref.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stop = false, raf = 0;
    let cleanup = () => {};
    (async () => {
      try {
        const { loadHausi, makeRenderer, makeScene, THREE } = await import("./three-hausi");
        const base = await loadHausi();
        if (stop) return;
        const r = makeRenderer(peek);
        const sc = makeScene(r);
        const pivot = new THREE.Group();
        const m = base.clone(true);
        m.position.set(0.1, 0, 0);
        pivot.add(m);
        const holder = new THREE.Group();
        holder.add(pivot);
        sc.add(holder);
        const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
        const size = () => {
          const w = peek.clientWidth, h = peek.clientHeight;
          r.setSize(w, h, false);
          cam.aspect = w / h;
          const dist = 0.98 / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
          cam.position.set(0, 0.74, dist);
          cam.lookAt(0, 0.74, 0);
          cam.updateProjectionMatrix();
        };
        size();
        addEventListener("resize", size);
        imgRef.current?.remove();
        let rise = reduce ? 1 : 0, riseT = reduce ? 1 : 0, tx = 0, ty = 0, rx = 0, ry = 0, visible = false, lastMove = -10;
        const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) riseT = 1; });
        io.observe(peek);
        const onMove = (e: PointerEvent) => {
          const b = peek.getBoundingClientRect();
          const cx = b.left + b.width / 2, cy = b.top + b.height * 0.4;
          ty = THREE.MathUtils.clamp(((e.clientX - cx) / innerWidth) * 2.2, -0.9, 0.9);
          tx = THREE.MathUtils.clamp(((e.clientY - cy) / innerHeight) * 1.2, -0.35, 0.45);
          lastMove = performance.now() / 1000;
        };
        addEventListener("pointermove", onMove, { passive: true });
        const clock = new THREE.Clock();
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (!visible) return;
          const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
          if (!reduce && performance.now() / 1000 - lastMove > 2.5) { ty = Math.sin(t * 0.7) * 0.55; tx = Math.sin(t * 0.45) * 0.12; }
          rise += (riseT - rise) * Math.min(1, dt * 3);
          ry += (ty - ry) * Math.min(1, dt * 5);
          rx += (tx - rx) * Math.min(1, dt * 5);
          holder.position.y = -0.9 * (1 - rise) + (reduce ? 0 : Math.sin(t * 1.6) * 0.015);
          pivot.rotation.y = ry;
          pivot.rotation.x = rx;
          pivot.rotation.z = (reduce ? 0 : Math.sin(t * 1.1) * 0.03) - ry * 0.06;
          r.render(sc, cam);
        };
        loop();
        cleanup = () => {
          cancelAnimationFrame(raf);
          io.disconnect();
          removeEventListener("resize", size);
          removeEventListener("pointermove", onMove);
          r.dispose();
          r.domElement.remove();
        };
      } catch {
        if (imgRef.current) imgRef.current.style.transform = "translateY(20%)";
      }
    })();
    return () => { stop = true; cleanup(); };
  }, []);

  return (
    <div className="peek-zone">
      <div
        className="peek"
        ref={ref}
        role="img"
        aria-label="Hausi, the Saleshaus house mascot, peeking up and following your cursor"
      >
        <img ref={imgRef} className="peek-img" src="/img/hausi-wave.webp" alt="" />
      </div>
    </div>
  );
}
