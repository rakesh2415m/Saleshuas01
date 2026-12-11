"use client";
import { useEffect, useRef } from "react";

/** Hausi in 3D. Drag to turn it around. */
export default function HausiSpin() {
  const ref = useRef<HTMLDivElement>(null);
  const fb = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const box = ref.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stop = false, raf = 0, cleanup = () => {};
    (async () => {
      try {
        const { loadHausi, makeRenderer, makeScene, THREE } = await import("./three-hausi");
        const base = await loadHausi();
        if (stop) return;
        const r = makeRenderer(box);
        const sc = makeScene(r);
        const m = base.clone(true);
        const bb = new THREE.Box3().setFromObject(m);
        const c = bb.getCenter(new THREE.Vector3());
        m.position.sub(c);
        const g = new THREE.Group();
        g.add(m);
        sc.add(g);
        const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 48), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.28 }));
        sh.rotation.x = -Math.PI / 2;
        sh.position.y = bb.min.y - c.y - 0.005;
        sh.scale.set(1, 0.55, 1);
        sc.add(sh);
        const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
        cam.position.set(0, 0.25, 4.1);
        cam.lookAt(0, 0, 0);
        const size = () => { const w = box.clientWidth, h = box.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
        size();
        addEventListener("resize", size);
        fb.current?.remove();
        let ty = 0.3, tx = 0, ry = 0.3, rx = 0, visible = false, lastMove = -10;
        const io = new IntersectionObserver((es) => (visible = es[0].isIntersecting));
        io.observe(box);
        const move = (e: PointerEvent) => {
          const b = box.getBoundingClientRect();
          const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
          ty = THREE.MathUtils.clamp(((e.clientX - cx) / innerWidth) * 2.4, -0.85, 0.85);
          tx = THREE.MathUtils.clamp(((e.clientY - cy) / innerHeight) * 1.2, -0.3, 0.35);
          lastMove = performance.now() / 1000;
        };
        addEventListener("pointermove", move, { passive: true });
        const clock = new THREE.Clock();
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (!visible) return;
          const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
          if (!reduce && performance.now() / 1000 - lastMove > 2.5) { ty = Math.sin(t * 0.6) * 0.5; tx = Math.sin(t * 0.4) * 0.1; }
          ry += (ty - ry) * Math.min(1, dt * 5);
          rx += (tx - rx) * Math.min(1, dt * 5);
          g.rotation.y = ry;
          g.rotation.x = rx;
          g.position.y = reduce ? 0 : Math.sin(t * 1.8) * 0.05;
          r.render(sc, cam);
        };
        loop();
        cleanup = () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); removeEventListener("pointermove", move); r.dispose(); r.domElement.remove(); };
      } catch { /* keep the picture */ }
    })();
    return () => { stop = true; cleanup(); };
  }, []);
  return (
    <div className="hausi3d rv" ref={ref} role="img" aria-label="Hausi in 3D, turning to follow your cursor">
      <img ref={fb} src="/img/hausi-wave.webp" alt="" />
      <span className="tip mono">move your cursor, Hausi follows</span>
    </div>
  );
}
