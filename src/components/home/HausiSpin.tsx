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
        let drag = false, lx = 0, vel = reduce ? 0 : 0.6, rotY = 0.3, visible = false;
        const io = new IntersectionObserver((es) => (visible = es[0].isIntersecting));
        io.observe(box);
        const down = (e: PointerEvent) => { drag = true; lx = e.clientX; box.setPointerCapture(e.pointerId); box.style.cursor = "grabbing"; };
        const move = (e: PointerEvent) => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; rotY += dx * 0.012; vel = dx * 0.6; };
        const up = () => { drag = false; box.style.cursor = "grab"; };
        box.addEventListener("pointerdown", down);
        box.addEventListener("pointermove", move);
        box.addEventListener("pointerup", up);
        box.addEventListener("pointercancel", up);
        const clock = new THREE.Clock();
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (!visible) return;
          const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
          if (!drag) { vel += ((reduce ? 0 : 0.6) - vel) * Math.min(1, dt * 1.5); rotY += vel * dt; }
          g.rotation.y = rotY;
          g.position.y = reduce ? 0 : Math.sin(t * 1.8) * 0.05;
          r.render(sc, cam);
        };
        loop();
        cleanup = () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); r.dispose(); r.domElement.remove(); };
      } catch { /* keep the picture */ }
    })();
    return () => { stop = true; cleanup(); };
  }, []);
  return (
    <div className="hausi3d rv" ref={ref} role="img" aria-label="Hausi in 3D. Drag to turn it around.">
      <img ref={fb} src="/img/hausi-wave.webp" alt="" />
      <span className="tip mono">drag to spin Hausi</span>
    </div>
  );
}
