"use client";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { frontSway } from "../../domain/cabin-motion";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  loadCabinMaterialAssets,
  type CabinMaterialAssets,
} from "./materialAssets";
import { createCabinStudio, loadCabinStudioEnvironment } from "./cabinStudio";
import { installCabinReflections } from "./cabinReflections";
import { installDoorPockets, withinDoorPocket } from "./doorPockets";
import type { CabinConfig } from "../../domain/cabin";
import { buildCab } from "./buildCab";
import { cabinPartForNames, type CabinPart } from "../../domain/cabin-parts";
import { showRetractedDoors } from "./presentation";
export type CameraView =
  | "front"
  | "inside"
  | "cop"
  | "landing"
  | "hall"
  | "ceiling";
export type CabViewerHandle = {
  poster: () => string;
  exportModel: () => Promise<ArrayBuffer>;
  reset: () => void;
  zoom: (factor: number) => void;
};
type Props = {
  configuration: CabinConfig;
  gateOpen: boolean;
  landingOpen: boolean;
  turntable: boolean;
  view: CameraView;
  reducedMotion: boolean;
  onReady?: (ready: boolean) => void;
  onSelectPart?: (part: CabinPart) => void;
  presentationMode?: boolean;
  backgroundColor?: string;
};
const CabViewer = forwardRef<CabViewerHandle, Props>(
  function CabViewer(p, ref) {
    const host = useRef<HTMLDivElement>(null),
      engine = useRef<any>(null),
      latest = useRef(p),
      [error, setError] = useState(""),
      [generation, setGeneration] = useState(0),
      [resources, setResources] = useState<{
        assets: CabinMaterialAssets;
        environment: THREE.DataTexture;
      } | null>(null);
    useEffect(() => {
      let active = true;
      setError("");
      Promise.all([loadCabinMaterialAssets(), loadCabinStudioEnvironment()])
        .then(([assets, environment]) => {
          if (active) setResources({ assets, environment });
        })
        .catch((error) => {
          if (active)
            setError(
              error instanceof Error
                ? error.message
                : "Could not load cabin materials",
            );
        });
      return () => {
        active = false;
      };
    }, [generation]);
    useEffect(() => {
      latest.current = p;
      if (engine.current) engine.current.dirty = true;
    }, [p]);
    useImperativeHandle(
      ref,
      () => ({
        poster: () => {
          if (!engine.current) throw Error("The 3D preview is not ready");
          const e = engine.current;
          e.studio.render();
          return e.renderer.domElement.toDataURL("image/png");
        },
        reset: () => engine.current?.setCamera("front", true),
        zoom: (factor) => {
          const e = engine.current;
          if (!e || !Number.isFinite(factor) || factor <= 0) return;
          if (e.moving) {
            e.camera.position.copy(e.goalCamera);
            e.controls.target.copy(e.goalTarget);
          }
          const offset = e.camera.position.clone().sub(e.controls.target);
          const length = THREE.MathUtils.clamp(offset.length() * factor, e.controls.minDistance, e.controls.maxDistance);
          e.camera.position.copy(e.controls.target).add(offset.setLength(length));
          e.moving = false;
          e.controls.update();
          e.dirty = true;
        },
        exportModel: async () => {
          const e = engine.current;
          if (!e) throw Error("The 3D model is not ready");
          e.exporting = true;
          e.reflections.forExport(true);
          e.pockets.forExport(true);
          try {
            const { GLTFExporter } = await import(
              "three/addons/exporters/GLTFExporter.js"
            );
            const nodes: THREE.Object3D[] = [];
            e.model.group.traverse((n: THREE.Object3D) => nodes.push(n));
            const pose = () =>
              new Map(
                nodes.map((n) => [
                  n.uuid,
                  {
                    position: n.position.toArray(),
                    quaternion: n.quaternion.toArray(),
                    scale: n.scale.toArray(),
                  },
                ]),
              );
            e.model.animateGate(0);
            e.model.animateLanding(0);
            const closed = pose();
            e.model.animateGate(1);
            e.model.animateLanding(1);
            const opened = pose();
            const tracks: THREE.KeyframeTrack[] = [];
            for (const node of nodes) {
              const a = closed.get(node.uuid)!,
                b = opened.get(node.uuid)!;
              for (const property of [
                "position",
                "quaternion",
                "scale",
              ] as const)
                if (
                  a[property].some(
                    (v, i) => Math.abs(v - b[property][i]) > 0.00001,
                  )
                ) {
                  const vals = [...a[property], ...b[property], ...a[property]];
                  tracks.push(
                    property === "quaternion"
                      ? new THREE.QuaternionKeyframeTrack(
                          node.uuid + "." + property,
                          [0, 1.5, 3],
                          vals,
                        )
                      : new THREE.VectorKeyframeTrack(
                          node.uuid + "." + property,
                          [0, 1.5, 3],
                          vals,
                        ),
                  );
                }
            }
            const animation = tracks.length
              ? [new THREE.AnimationClip("Door opening cycle", 3, tracks)]
              : [];
            e.model.animateGate(e.gate);
            e.model.animateLanding(e.landing);
            const result = await new GLTFExporter().parseAsync(e.model.group, {
              binary: true,
              animations: animation,
              onlyVisible: true,
            });
            if (!(result instanceof ArrayBuffer))
              throw Error("Could not export the 3D model");
            return result;
          } finally {
            e.model.animateGate(e.gate);
            e.model.animateLanding(e.landing);
            e.reflections.forExport(false);
            e.pockets.forExport(false);
            e.exporting = false;
            e.dirty = true;
          }
        },
      }),
      [],
    );
    useEffect(() => {
      const parent = host.current;
      if (!parent || !resources) return;
      let renderer: THREE.WebGLRenderer | undefined,
        animation = 0,
        model: ReturnType<typeof buildCab> | undefined,
        controls: OrbitControls | undefined,
        resize: ResizeObserver | undefined,
        studio: ReturnType<typeof createCabinStudio> | undefined;
      try {
        setError("");
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: !!latest.current.backgroundColor,
          preserveDrawingBuffer: true,
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.localClippingEnabled = true;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.95;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.domElement.setAttribute(
          "aria-label",
          "Interactive 3D Vertra elevator cabin",
        );
        renderer.domElement.setAttribute("role", "img");
        renderer.domElement.tabIndex = 0;
        parent.appendChild(renderer.domElement);
        const scene = new THREE.Scene();
        scene.background = new THREE.Color("#f6f7f8");
        const camera = new THREE.PerspectiveCamera(34, 1, 0.02, 40);
        let interacting=false, interactionQuality=false;
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.075;
        controls.minDistance = 0.4;
        controls.maxDistance = 20;
        controls.minPolarAngle = 0.25;
        controls.maxPolarAngle = Math.PI * 0.55;
        controls.autoRotate = false;
        controls.minAzimuthAngle = -0.55;
        controls.maxAzimuthAngle = 0.55;
        studio = createCabinStudio(
          renderer,
          scene,
          camera,
          resources.environment,
          latest.current.backgroundColor,
        );
        studio.configure(latest.current.configuration);
        model = buildCab(latest.current.configuration, resources.assets);
        scene.add(model.group);
        const e: any = {
          renderer,
          scene,
          camera,
          controls,
          model,
          studio,
          assets: resources.assets,
          reflections: installCabinReflections(model.group),
          pockets: installDoorPockets(
            model.group,
            latest.current.configuration,
          ),
          configuration: latest.current.configuration,
          gate: latest.current.gateOpen ? 1 : 0,
          landing: latest.current.landingOpen ? 1 : 0,
          dirty: true,
          exporting: false,
          moving: false,
          goalCamera: new THREE.Vector3(),
          goalTarget: new THREE.Vector3(),
          setCamera: (view: CameraView, instant = false) => {
            const c = latest.current.configuration,
              w = c.width / 1000,
              h = c.height / 1000,
              d = c.depth / 1000;
            const center = new THREE.Vector3(0, h * 0.49, 0);
            e.swaySeconds = 0; e.wasSwaying = false;
            controls!.minAzimuthAngle = view === "front" ? -0.55 : -Math.PI / 2.1;
            controls!.maxAzimuthAngle = view === "front" ? 0.55 : Math.PI / 2.1;
            controls!.maxPolarAngle =
              view === "ceiling" ? Math.PI - 0.025 : Math.PI * 0.55;
            camera.fov = 34;
            let position = new THREE.Vector3(
              w * (latest.current.presentationMode ? 0 : 0.65),
              h * (latest.current.presentationMode ? 0.58 : 0.75),
              Math.max(
                h * 2.15,
                d * 2.8,
                (w * 1.9) /
                  (2 * Math.tan((34 * Math.PI) / 360) * camera.aspect),
              ),
            );
            if (view === "inside") {
              camera.fov = 76;
              position.set(0, h * 0.65, d * 0.48 + 0.18);
              center.set(0, h * 0.48, -d * 0.38);
            }
            if (view === "ceiling") {
              center.set(0, h - 0.035, 0);
              position.set(0, h * 0.3, d * 0.04);
              const distance = center.distanceTo(position);
              camera.fov = Math.min(
                120,
                Math.max(
                  42,
                  (2 *
                    Math.atan(
                      (Math.max(d, w / camera.aspect) * 0.6) / distance,
                    ) *
                    180) /
                    Math.PI,
                ),
              );
            }
            controls!.minDistance = view === "inside" ? 0.15 : 0.4;
            controls!.maxDistance = view === "inside" ? 2.4 : 9;
            controls!.enablePan = view !== "inside";
            camera.updateProjectionMatrix();
            if (view === "cop") {
              const side = c.copSide === "right" ? 1 : -1,
                panelZ = d / 2 - Math.min(0.26, d * 0.32),
                panelY =
                  c.copStyle === "full-height"
                    ? h / 2
                    : c.copStyle === "horizontal"
                      ? Math.min(1, h * 0.55)
                      : Math.min(h * 0.54, 1.18),
                panelHeight =
                  c.copStyle === "full-height"
                    ? Math.min(h - 0.18, 1.95)
                    : c.copStyle === "touchscreen"
                      ? 0.67
                      : c.copStyle === "horizontal"
                        ? 0.19 +
                          Math.ceil(c.stops / Math.min(5, c.stops)) * 0.044
                        : Math.min(
                            1.2,
                            0.45 +
                              Math.ceil(
                                c.stops / (c.copStyle === "slim" ? 1 : 2),
                              ) *
                                0.041,
                          );
              // Look across the cabin at the panel face, rather than along the
              // wall from outside the entrance. Fit tall COPs without clipping.
              position.set(-side * w * 0.34, panelY + 0.025, panelZ + 0.08);
              center.set(side * (w * 0.5 - 0.02), panelY, panelZ);
              camera.fov = Math.min(
                120,
                Math.max(
                  42,
                  (2 *
                    Math.atan(
                      Math.max(
                        panelHeight * 0.62,
                        ((c.copStyle === "horizontal"
                          ? Math.min(0.56, d - 0.13)
                          : 0.19) *
                          0.7) /
                          camera.aspect,
                      ) / center.distanceTo(position),
                    ) *
                    180) /
                    Math.PI,
                ),
              );
            }
            if (view === "hall") {
              position.set(w / 2 + 0.43, 1.25, d / 2 + 1.1);
              center.set(w / 2 + 0.112, 1.13, d / 2 + 0.18);
            }
            if (view === "landing") {
              position.set(
                -w * 0.35,
                h * 0.75,
                Math.max(
                  h * 2.2,
                  (w * 1.9) /
                    (2 * Math.tan((34 * Math.PI) / 360) * camera.aspect),
                ),
              );
              center.set(0, h * 0.49, d * 0.5 + 0.15);
            }
            camera.updateProjectionMatrix();
            e.goalCamera.copy(position);
            e.goalTarget.copy(center);
            e.moving = true;
            if (instant || latest.current.reducedMotion) {
              camera.position.copy(position);
              controls!.target.copy(center);
              e.moving = false;
            }
            e.dirty = true;
          },
        };
        engine.current = e;
        e.inViewport = true;
        e.visibilityObserver = new IntersectionObserver(([entry]) => {
          e.inViewport = entry.isIntersecting;
          e.dirty = true;
        }, { rootMargin: "80px" });
        e.visibilityObserver.observe(parent);
        let pointerStart: { x: number; y: number } | null = null;
        const pointerDown = (ev: PointerEvent) => {
          pointerStart = { x: ev.clientX, y: ev.clientY };
        };
        const pointerUp = (ev: PointerEvent) => {
          const start = pointerStart;
          pointerStart = null;
          if (
            !start ||
            Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 6 ||
            !latest.current.onSelectPart
          )
            return;
          const rect = renderer!.domElement.getBoundingClientRect(),
            ray = new THREE.Raycaster();
          ray.setFromCamera(
            new THREE.Vector2(
              ((ev.clientX - rect.left) / rect.width) * 2 - 1,
              (-(ev.clientY - rect.top) / rect.height) * 2 + 1,
            ),
            camera,
          );
          const hit = ray
            .intersectObjects(e.model.group.children, true)
            .find(withinDoorPocket);
          if (!hit) return;
          const names: string[] = [];
          let node: THREE.Object3D | null = hit.object;
          while (node && node !== e.model.group) {
            names.push(node.name);
            node = node.parent;
          }
          const part = cabinPartForNames(names);
          if (part) latest.current.onSelectPart(part);
        };
        const keyboard = (event: KeyboardEvent) => {
          const keys = ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","="];
          if (!keys.includes(event.key)) return;
          event.preventDefault(); e.moving = false;
          const offset = camera.position.clone().sub(controls!.target);
          const spherical = new THREE.Spherical().setFromVector3(offset);
          if (event.key === "ArrowLeft") spherical.theta -= 0.12;
          if (event.key === "ArrowRight") spherical.theta += 0.12;
          if (event.key === "ArrowUp") spherical.phi -= 0.1;
          if (event.key === "ArrowDown") spherical.phi += 0.1;
          if (event.key === "+" || event.key === "=") spherical.radius *= 0.9;
          if (event.key === "-") spherical.radius *= 1.1;
          spherical.phi = Math.max(controls!.minPolarAngle, Math.min(controls!.maxPolarAngle, spherical.phi));
          spherical.radius = Math.max(controls!.minDistance, Math.min(controls!.maxDistance, spherical.radius));
          camera.position.copy(controls!.target).add(new THREE.Vector3().setFromSpherical(spherical));
          controls!.update(); e.dirty = true;
        };
        renderer.domElement.addEventListener("keydown", keyboard);
        renderer.domElement.addEventListener("pointerdown", pointerDown);
        renderer.domElement.addEventListener("pointerup", pointerUp);
        e.removePartListeners = () => {
          renderer!.domElement.removeEventListener("keydown", keyboard);
          renderer!.domElement.removeEventListener("pointerdown", pointerDown);
          renderer!.domElement.removeEventListener("pointerup", pointerUp);
        };
        e.setCamera(latest.current.view, true);
        model.animateGate(e.gate);
        model.animateLanding(e.landing);
        showRetractedDoors(
          model.group,
          !!latest.current.presentationMode && latest.current.gateOpen,
          !!latest.current.presentationMode && latest.current.landingOpen,
        );
        controls.addEventListener("end", () => { interacting=false; e.dirty=true; });
        controls.addEventListener("start", () => {
          interacting=true;
          e.moving = false;
          e.dirty = true;
        });
        controls.addEventListener("change", () => {
          e.lastControlChange = performance.now();
          e.dirty = true;
        });
        resize = new ResizeObserver(() => {
          const width = parent.clientWidth,
            height = parent.clientHeight;
          if (!width || !height) return;
          // Preserve phone detail without forcing desktop supersampling on
          // every frame. Bound the full post-processing buffer on touch devices.
          const phone = matchMedia('(pointer: coarse)').matches || window.innerWidth <= 1100;
          const scale = Math.min(
            phone ? Math.min(2, window.devicePixelRatio || 1) : Math.min(2.5, Math.max(2, window.devicePixelRatio || 1)),
            Math.sqrt((phone ? 1_600_000 : 8_300_000) / (width * height)),
            renderer!.capabilities.maxTextureSize / Math.max(width, height),
          );
          renderer!.setPixelRatio(scale);
          renderer!.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          e.setCamera(latest.current.view, true);
          controls!.update();
          studio!.resize(width, height);
          studio!.render();
          e.dirty = true;
        });
        resize.observe(parent);
        let previous = performance.now();
        const loop = (now: number) => {
          animation = requestAnimationFrame(loop);
          const dt = Math.min((now - previous) / 1000, 0.05);
          previous = now;
          if (e.exporting || document.hidden || !e.inViewport) return;
          const props = latest.current,
            gate = props.gateOpen ? 1 : 0,
            landing = props.landingOpen ? 1 : 0;
          const speed = props.reducedMotion ? 1 : 1 - Math.exp(-dt * 5);
          if (
            Math.abs(e.gate - gate) > 0.001 ||
            Math.abs(e.landing - landing) > 0.001
          ) {
            e.gate = THREE.MathUtils.lerp(e.gate, gate, speed);
            e.landing = THREE.MathUtils.lerp(e.landing, landing, speed);
            e.model.animateGate(e.gate);
            e.model.animateLanding(e.landing);
            e.dirty = true;
          }
          if (e.moving) {
            camera.position.lerp(e.goalCamera, speed);
            controls!.target.lerp(e.goalTarget, speed);
            if (
              camera.position.distanceTo(e.goalCamera) < 0.005 &&
              controls!.target.distanceTo(e.goalTarget) < 0.005
            )
              e.moving = false;
            e.dirty = true;
          }
          const swaying = props.turntable && props.view === "front" && !props.reducedMotion && !e.moving;
          controls!.autoRotate = false;
          if (swaying) {
            if (!e.wasSwaying) e.swayAngle = controls!.getAzimuthalAngle();
            e.swaySeconds = (e.swaySeconds ?? 0) + dt;
            e.swayAngle = THREE.MathUtils.damp(e.swayAngle, frontSway(e.swaySeconds), 1.8, dt);
            const radius = Math.hypot(camera.position.x - controls!.target.x, camera.position.z - controls!.target.z);
            camera.position.x = controls!.target.x + Math.sin(e.swayAngle) * radius;
            camera.position.z = controls!.target.z + Math.cos(e.swayAngle) * radius;
            e.dirty = true;
          }
          e.wasSwaying = swaying;
          controls!.update(dt);
          const moving=interacting || performance.now()-(e.lastControlChange ?? -1000)<150 || e.moving || swaying || Math.abs(e.gate-gate)>.001 || Math.abs(e.landing-landing)>.001;
          if(moving!==interactionQuality){interactionQuality=moving;const w=parent.clientWidth,h=parent.clientHeight;const density=Math.min(moving?1.25:2.5,Math.max(2,devicePixelRatio||1),Math.sqrt((matchMedia('(pointer: coarse)').matches?3500000:8300000)/(w*h)),renderer!.capabilities.maxTextureSize/Math.max(w,h));renderer!.setPixelRatio(density);renderer!.setSize(w,h,false);studio!.resize(w,h);e.dirty=true;}
          if (e.dirty) {
            studio!.render(moving);
            e.dirty = false;
          }
        };
        animation = requestAnimationFrame(loop);
        p.onReady?.(true);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not start 3D preview",
        );
        p.onReady?.(false);
      }
      return () => {
        engine.current?.removePartListeners?.();
        engine.current?.visibilityObserver?.disconnect();
        cancelAnimationFrame(animation);
        resize?.disconnect();
        controls?.dispose();
        engine.current?.reflections?.dispose();
        engine.current?.pockets?.dispose();
        (engine.current?.model ?? model)?.dispose();
        studio?.dispose();
        if (renderer) {
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        }
        engine.current = null;
        p.onReady?.(false);
      };
    }, [resources]);
    useEffect(() => {
      const e = engine.current;
      if (!e) return;
      try {
        const next = buildCab(p.configuration, e.assets);
        e.reflections.dispose();
        e.pockets.dispose();
        e.scene.remove(e.model.group);
        e.model.dispose();
        e.model = next;
        e.scene.add(next.group);
        e.reflections = installCabinReflections(next.group);
        e.pockets = installDoorPockets(next.group, p.configuration);
        e.studio.configure(p.configuration);
        next.animateGate(e.gate);
        next.animateLanding(e.landing);
        e.dirty = true;
        const old = e.configuration;
        e.configuration = p.configuration;
        if (
          ["width", "depth", "height"].some(
            (k) => old[k] !== p.configuration[k as keyof CabinConfig],
          )
        )
          e.setCamera(p.view, false);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not update the cab",
        );
      }
    }, [JSON.stringify(p.configuration)]);
    useEffect(() => {
      engine.current?.setCamera(p.view, false);
    }, [p.view]);
    useEffect(() => {
      const e = engine.current;
      if (!e) return;
      showRetractedDoors(
        e.model.group,
        !!p.presentationMode && p.gateOpen,
        !!p.presentationMode && p.landingOpen,
      );
      e.dirty = true;
    }, [
      generation,
      p.presentationMode,
      p.gateOpen,
      p.landingOpen,
      JSON.stringify(p.configuration),
    ]);
    return (
      <div className="vc-render-host" ref={host}>
        {error && (
          <div className="vc-render-error" role="alert">
            <strong>The 3D preview could not start</strong>
            <p>{error}</p>
            <button onClick={() => setGeneration((v) => v + 1)}>
              Retry 3D preview
            </button>
            <p>Your saved selections remain available.</p>
          </div>
        )}
      </div>
    );
  },
);
export default CabViewer;
