"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { InstrumentDefinition } from "@/data/instruments/types";
import { getModel } from "@/lib/summary";
import { useConfigurator } from "@/store/configurator";

const WOODS: Record<string, string> = {
  sitka: "#d9b77a", "abeto-alemao": "#e1d0a6", "red-cedar": "#b8794d", mogno: "#986548",
  jacaranda: "#583b2b", maple: "#c7a575", imbuia: "#654532", cedro: "#a87651", marupa: "#b69a70",
  ebano: "#211a17", "pau-ferro": "#76523e", "black-purple": "#302137",
};

const FINISH_ROUGHNESS: Record<string, number> = {
  brilho: 0.17,
  "semi-brilho": 0.3,
  fosco: 0.56,
};

function selected(values: Record<string, { optionId?: string }>, field: string, fallback: string) {
  const value = values[field]?.optionId;
  return value && value !== "__other__" ? value : fallback;
}

export default function Instrument3DViewer({ definition }: { definition: InstrumentDefinition }) {
  const t = useTranslations("config");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<THREE.Group | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const homeCameraRef = useRef<THREE.Vector3 | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const modelId = useConfigurator((s) => s.modelId);
  const values = useConfigurator((s) => s.values);
  const model = getModel(definition, modelId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !modelId) return;

    let disposed = false;
    let frame = 0;
    const resetStatusFrame = window.requestAnimationFrame(() => {
      setReady(false);
      setFailed(false);
    });
    let renderer: THREE.WebGLRenderer;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 20);
    const target = new THREE.Vector3(0, 0.22, 0);
    camera.position.set(0.72, 0.48, 1.55);
    camera.lookAt(target);

    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      const failFrame = window.requestAnimationFrame(() => setFailed(true));
      return () => window.cancelAnimationFrame(failFrame);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    scene.add(new THREE.HemisphereLight(0xffe8c3, 0x1a1713, 2.0));
    const key = new THREE.DirectionalLight(0xffe5bd, 2.4);
    key.position.set(-1.8, 2.6, 2.1);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xd3dcef, 1.0);
    fill.position.set(1.5, 0.9, -1.0);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xd8a848, 0.7);
    rim.position.set(1.2, 1.5, 0.4);
    scene.add(rim);

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 0.9;
    controls.maxDistance = 2.5;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI - 0.25;
    controlsRef.current = controls;
    cameraRef.current = camera;
    homeCameraRef.current = camera.position.clone();

    const draw = () => {
      frame = 0;
      controls.update();
      renderer.render(scene, camera);
    };
    const invalidate = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };
    controls.addEventListener("change", invalidate);

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      camera.aspect = bounds.width / bounds.height;
      camera.updateProjectionMatrix();
      renderer.setSize(bounds.width, bounds.height, false);
      invalidate();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement ?? canvas);
    resize();

    new GLTFLoader().load(
      `/models/${modelId}.glb`,
      (gltf) => {
        if (disposed) {
          gltf.scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) obj.geometry.dispose();
          });
          return;
        }
        rootRef.current = gltf.scene;
        scene.add(gltf.scene);
        setReady(true);
        invalidate();
      },
      undefined,
      () => {
        if (!disposed) setFailed(true);
      },
    );

    return () => {
      disposed = true;
      window.cancelAnimationFrame(resetStatusFrame);
      observer.disconnect();
      controls.removeEventListener("change", invalidate);
      controls.dispose();
      if (frame) window.cancelAnimationFrame(frame);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
      renderer.dispose();
      rootRef.current = null;
      controlsRef.current = null;
      cameraRef.current = null;
      homeCameraRef.current = null;
    };
  }, [modelId]);

  useEffect(() => {
    const scene = rootRef.current;
    if (!scene || !model || !ready) return;
    const id = model.id;
    const prefix = `M_${id}_`;
    const cutaway = selected(values, "cutaway", "sem-cutaway");
    const rosette = selected(values, "roseta", "jacaranda-exclusiva");
    const marker = selected(values, "marcacao", "dots-6mm");
    const headstock = selected(values, "headstock", "modelo-1");
    const guard = values.escudo?.optionId;
    const armRest = selected(values, "armRest", "sem-arm-rest");
    const scaleLength = Number.parseInt(model.scale, 10) || 645;
    const finish = FINISH_ROUGHNESS[selected(values, "acabamento", "semi-brilho")] ?? 0.3;
    const tunerFinish = values.tarraxasAcabamento?.optionId;
    const tunerColor = tunerFinish === "gold" ? "#c9a227" : tunerFinish === "black" ? "#242424" : tunerFinish === "cosmo-black" ? "#46464a" : "#c0c0c0";
    const guardName = guard === "__other__" ? "" : (guard ?? "").replaceAll("-", "_");

    scene.traverse((obj) => {
      if (obj.name.startsWith("Model_")) obj.visible = obj.name === `Model_${id}`;
      if (!obj.name.startsWith(prefix)) return;

      if (obj.name.includes("_BodyTop_") || obj.name.includes("_BodyBack_") || obj.name.includes("_BodySides_") || obj.name.includes("_Binding_")) {
        obj.visible = obj.name.includes(`_${cutaway}`);
      }
      if (obj.name.includes("_Rosette_")) obj.visible = obj.name.includes(`_Rosette_${rosette}_`);
      if (obj.name.includes("_Marker_")) {
        const markerKey = marker === "cruz-losango" ? "Marker_cross" : marker === "floral" ? "Marker_floral" : "Marker_dot";
        obj.visible = obj.name.includes(markerKey) || (marker === "cruz-losango" && obj.name.includes("Marker_diamond"));
      }
      if (obj.name.includes("_Headstock_")) obj.visible = obj.name.includes(`_Headstock_${headstock}`);
      if (obj.name.includes("_Tuner_") || obj.name.includes("_TunerButton_")) obj.visible = obj.name.includes(`_${headstock}_`);
      if (obj.name.includes("_Pickguard_")) obj.visible = Boolean(guardName) && obj.name.endsWith(guardName);
      if (obj.name.endsWith("_ArmRest")) obj.visible = armRest === "arm-rest-madeira";
      if (obj.name.includes("_Fret_")) {
        const fretSize = selected(values, "trastesTamanho", "medio");
        const factor = fretSize === "jumbo" ? 1.16 : fretSize === "medio-jumbo" ? 1.08 : 1;
        obj.scale.x = factor;
      }
      if (obj.name.endsWith("_ScaleAssembly")) obj.scale.z = scaleLength / 645;
    });

    const colors: Record<string, string | undefined> = {
      MAT_TopWood: WOODS[selected(values, "tampo", "sitka")],
      MAT_BackWood: WOODS[selected(values, "fundoLateral", "jacaranda")],
      MAT_SideWood: WOODS[selected(values, "fundoLateral", "jacaranda")],
      MAT_NeckWood: WOODS[selected(values, "braco", "mogno")],
      MAT_FretboardWood: WOODS[selected(values, "escala", "ebano")],
      MAT_BridgeWood: WOODS[selected(values, "cavalete", "ebano")],
      MAT_TunerMetal: tunerColor,
      MAT_FretMetal: selected(values, "trastes", "sanko-gotoh-liga").includes("inox") ? "#d6dae0" : "#aaa89e",
      MAT_Bone: selected(values, "nutRastilho", "nature-bone") === "grafitech" ? "#5d5d5d" : selected(values, "nutRastilho", "nature-bone") === "sintetico" ? "#ece6d6" : "#dfcda8",
      MAT_Binding: values.filetes?.optionId === "maple" ? "#d4b37d" : values.filetes?.optionId === "madre-perola" ? "#e3dfd2" : values.filetes?.optionId === "abalone" ? "#68a29b" : values.filetes?.optionId === "tortoise" ? "#512d1d" : "#674431",
      MAT_Pickguard: guard?.endsWith("madeira") ? (WOODS[selected(values, "tampo", "sitka")] ?? "#9a6844") : "#572c20",
      MAT_Abalone: rosette === "abalone" ? "#69a7a0" : "#82aaa4",
      MAT_Pearl: rosette === "madre-perola" ? "#ece8db" : "#d8cfb7",
    };

    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.material) return;
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const material of materials) {
        const color = colors[material.name];
        if (color && "color" in material) (material as THREE.MeshStandardMaterial).color.set(color);
          if (["MAT_TopWood", "MAT_BackWood", "MAT_SideWood", "MAT_NeckWood", "MAT_FretboardWood", "MAT_BridgeWood", "MAT_Binding"].includes(material.name)) {
          const standard = material as THREE.MeshStandardMaterial;
          if ("roughness" in standard) standard.roughness = finish;
          standard.needsUpdate = true;
        }
      }
    });

    const controls = controlsRef.current;
    if (controls) controls.dispatchEvent({ type: "change" });
  }, [model, modelId, values, ready]);

  function rotate(delta: number) {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta += delta;
    camera.position.setFromSpherical(spherical).add(controls.target);
    controls.update();
  }

  function resetView() {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const home = homeCameraRef.current;
    if (!camera || !controls || !home) return;
    camera.position.copy(home);
    controls.target.set(0, 0.22, 0);
    controls.update();
  }

  return (
    <section className="rounded-lg border border-line/70 bg-surface/60 p-4 md:p-5 mb-6" aria-labelledby="instrument-viewer-title">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
        <div>
          <h3 id="instrument-viewer-title" className="[font-family:var(--font-display)] text-xl md:text-2xl gold-text">
            {t("viewerTitle")}
          </h3>
          <p className="text-xs text-muted mt-1">{t("viewerHint")}</p>
        </div>
        <div className="flex items-center gap-2" aria-label={t("viewerControls")}>
          <button type="button" onClick={() => rotate(-Math.PI / 4)} className="rounded border border-line px-3 py-2 text-xs text-cream/80 hover:border-gold/60 hover:text-gold transition-colors" aria-label={t("viewerRotateLeft")}>↶</button>
          <button type="button" onClick={resetView} className="rounded border border-line px-3 py-2 text-xs text-cream/80 hover:border-gold/60 hover:text-gold transition-colors">{t("viewerReset")}</button>
          <button type="button" onClick={() => rotate(Math.PI / 4)} className="rounded border border-line px-3 py-2 text-xs text-cream/80 hover:border-gold/60 hover:text-gold transition-colors" aria-label={t("viewerRotateRight")}>↷</button>
        </div>
      </div>
      <div className="relative h-[300px] overflow-hidden rounded-md bg-[radial-gradient(ellipse_at_center,rgba(201,162,39,0.10),rgba(10,10,10,0.2)_62%)] sm:h-[380px] md:h-[440px]">
        {model && (failed || !ready) && (
          <div className="absolute inset-0 grid place-items-center p-5">
            {failed ? (
              <div className="w-full max-w-xs text-center">
                <Image src={model.image} alt={model.name} width={800} height={600} className="mx-auto mb-3 max-h-56 w-auto object-contain" />
                <p className="text-xs text-muted">{t("viewerUnavailable")}</p>
              </div>
            ) : (
              <p className="text-xs uppercase tracking-[0.2em] text-gold/80">{t("viewerLoading")}</p>
            )}
          </div>
        )}
        <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full touch-none ${ready && !failed ? "" : "opacity-0"}`} aria-label={t("viewerCanvasAlt", { model: model?.name ?? "" })} role="img" />
      </div>
    </section>
  );
}
