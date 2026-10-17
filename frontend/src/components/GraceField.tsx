// Adapted from ThreeUI's MIT-licensed EmeraldHorizonBackground (Meng To).
// Original shader retained; adds graceful WebGL failure and visibility/reduced-motion handling.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  LUMINA_FRAGMENT_SHADER,
  LUMINA_VERTEX_SHADER,
} from "./emeraldHorizonShaders";
export default function GraceField() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }
    const el = host.current;
    el.appendChild(renderer.domElement);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
    const scene = new THREE.Scene(),
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      u_time: { value: 0 },
      u_resolution: { value: new THREE.Vector2(1, 1) },
      u_wave_scale: { value: 0.8 },
      u_variation: { value: 0.7 },
      u_glow: { value: 0.8 },
      u_vignette: { value: 1 },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: LUMINA_VERTEX_SHADER,
      fragmentShader: LUMINA_FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(geometry, material));
    let frame = 0,
      visible = true;
    const start = performance.now();
    const render = (now: number) => {
      frame = 0;
      uniforms.u_time.value = (now - start) * 0.0002;
      renderer.render(scene, camera);
      if (visible && !document.hidden) frame = requestAnimationFrame(render);
    };
    const sync = () => {
      if (visible && !document.hidden && !frame)
        frame = requestAnimationFrame(render);
      else if ((!visible || document.hidden) && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    const resize = () => {
      const r = el.getBoundingClientRect();
      renderer.setSize(r.width, r.height);
      uniforms.u_resolution.value.set(r.width, r.height);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    resize();
    sync();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  return <div className="grace-field" ref={host} aria-hidden="true" />;
}
