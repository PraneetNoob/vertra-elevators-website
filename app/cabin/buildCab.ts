import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { CabinMaterialAssets, ScannedSurface } from "./materialAssets";
import { ceilingDesigns } from "../../domain/ceiling-designs";
import ceilingArtwork from "./ceiling-artwork.json";
import { ceilingGeometry } from "./ceilingGeometry";
import {
  type CabinConfig,
  automaticDoors,
  wallFinishes,
  floors,
  metals,
} from "../../domain/cabin";

/** Metre-scale concept geometry; decorative ceiling motifs trace supplied artwork. */
export function buildCab(
  config: CabinConfig,
  assets?: CabinMaterialAssets,
): {
  group: THREE.Group;
  animateGate: (open: number) => void;
  animateLanding: (open: number) => void;
  dispose: () => void;
} {
  config = automaticDoors(config);
  if (typeof document === "undefined")
    throw new Error("Cabin geometry must be created in the browser.");
  const group = new THREE.Group();
  group.name = "VertraCabin";
  const w = config.width / 1000,
    d = config.depth / 1000,
    h = config.height / 1000;
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const ownedMaterial = <T extends THREE.Material>(material: T): T => {
    materials.add(material);
    return material;
  };
  const ownGeometry = <T extends THREE.BufferGeometry>(geometry: T): T => {
    geometries.add(geometry);
    return geometry;
  };
  const finish = wallFinishes.find((v) => v.id === config.wallFinish)!;
  const floorChoice = floors.find((v) => v.id === config.floorFinish)!;
  const metalColor = (id: string) =>
    metals.find((v) => v.id === id)?.color ?? "#b9c3cb";
  const fixture =
    config.fixtureMode === "matched" ? config.copFinish : config.handrailFinish;
  const lightFinish =
    config.fixtureMode === "matched" ? config.copFinish : config.lightFinish;

  const canvasTexture = (
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to create cabin material textures.");
    draw(ctx);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    textures.add(texture);
    return texture;
  };
  // A fixed seed keeps appearance consistent when rebuilding after a selection.
  const randomSource = (seed: number) => () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const surfaceTexture = (
    color: string,
    kind: "wood" | "stone" | "plain" | "marble" | "brushed",
    seed = 7,
  ) => {
    const rand = randomSource(seed);
    const map = canvasTexture(512, 1024, (ctx) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 512, 1024);
      if (kind === "wood") {
        for (let i = 0; i < 950; i++) {
          const x = rand() * 512,
            wave = 1 + rand() * 9,
            phase = rand() * 6.28;
          ctx.strokeStyle =
            rand() > 0.47
              ? `rgba(43,22,10,${0.025 + rand() * 0.11})`
              : `rgba(255,233,190,${0.02 + rand() * 0.09})`;
          ctx.lineWidth = 0.3 + rand() * 1.6;
          ctx.beginPath();
          for (let y = -16; y <= 1040; y += 16) {
            const xx =
              x +
              Math.sin(y / 155 + phase) * wave +
              Math.sin(y / 42 + phase) * 0.7;
            if (y === -16) ctx.moveTo(xx, y);
            else ctx.lineTo(xx, y);
          }
          ctx.stroke();
        }
        for (let i = 0; i < 5; i++) {
          const x = rand() * 512,
            y = rand() * 1024;
          for (let ring = 1; ring < 8; ring++) {
            ctx.strokeStyle = "rgba(55,31,16,.045)";
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.ellipse(x, y, ring * 1.2, ring * 8, -0.04, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      } else if (kind === "marble") {
        for (let i = 0; i < 15; i++) {
          ctx.strokeStyle = `rgba(104,113,116,${0.06 + rand() * 0.15})`;
          ctx.lineWidth = 0.3 + rand() * 1.8;
          let x = rand() * 512;
          ctx.beginPath();
          ctx.moveTo(x, -20);
          for (let y = 0; y < 1050; y += 38) {
            x += (rand() - 0.46) * 80;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      if (kind === "brushed") {
        for (let i = 0; i < 2200; i++) {
          const y = rand() * 1024;
          ctx.strokeStyle = `rgba(${rand() > 0.5 ? "255,255,255" : "55,67,75"},${rand() * 0.055})`;
          ctx.lineWidth = 0.35;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(512, y + rand() * 0.9);
          ctx.stroke();
        }
      } else {
        for (let i = 0; i < (kind === "stone" ? 22000 : 7000); i++) {
          ctx.fillStyle =
            rand() > 0.5
              ? `rgba(255,255,255,${rand() * 0.045})`
              : `rgba(16,19,18,${rand() * 0.045})`;
          ctx.fillRect(
            rand() * 512,
            rand() * 1024,
            1 + rand() * 1.5,
            1 + rand() * 1.5,
          );
        }
      }
    });
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    return map;
  };
  const scanned = (
    material: THREE.MeshPhysicalMaterial,
    source: ScannedSurface,
    physicalUv: boolean,
  ) => {
    const clone = (texture: THREE.Texture) => {
      const result = texture.clone();
      result.wrapS = result.wrapT = THREE.RepeatWrapping;
      result.anisotropy = 8;
      if (physicalUv) {
        // Vertical furniture veneer. The walnut source runs horizontally.
        const walnut = source === assets?.walnut;
        result.rotation = walnut ? Math.PI / 2 : 0;
        result.repeat.set(0.8, 0.8);
      } else {
        // One clean slab inside the scanned tile; exclude the grout entirely.
        const granite = source === assets?.granite;
        result.repeat.set(granite ? 0.16 : 0.25, 0.15);
        result.offset.set(granite ? 0.02 : 0.2, granite ? 0.64 : 0.6);
      }
      result.needsUpdate = true;
      textures.add(result);
      return result;
    };
    material.map = clone(source.color);
    material.roughnessMap = clone(source.roughness);
    material.normalMap = clone(source.normal);
    material.normalScale.set(
      physicalUv ? 0.16 : 0.08,
      physicalUv ? 0.16 : 0.08,
    );
    material.userData.physicalUv = physicalUv;
  };
  const brushedRoughness = canvasTexture(256, 1024, (ctx) => {
    const rand = randomSource(71);
    ctx.fillStyle = "#dddddd";
    ctx.fillRect(0, 0, 256, 1024);
    for (let x = 0; x < 256; x++) {
      const value = Math.round(208 + rand() * 35);
      ctx.fillStyle = `rgb(${value},${value},${value})`;
      ctx.fillRect(x, 0, 1, 1024);
    }
  });
  brushedRoughness.colorSpace = THREE.NoColorSpace;
  const wallSurface = (id: string) => {
    const f = wallFinishes.find((v) => v.id === id)!;
    const metallic = ["hairline", "champagne", "rose-gold", "gold-steel", "black-steel"].includes(id);
    if (assets) {
      const material = new THREE.MeshPhysicalMaterial({
        color: metallic ? f.color : "#ffffff",
        metalness: metallic ? 0.96 : 0,
        roughness: metallic ? 0.3 : f.grain ? 0.44 : 0.33,
        clearcoat: f.grain
          ? 0.32
          : id.includes("marble") || id === "onyx"
            ? 0.5
            : 0.12,
        clearcoatRoughness: 0.22,
        roughnessMap: metallic ? brushedRoughness : null,
        anisotropy: 0,
        anisotropyRotation: Math.PI / 2,
      });
      if (f.grain) {
        scanned(
          material,
          ["walnut", "elm"].includes(id) ? assets.walnut : assets.oak,
          true,
        );
        // The walnut scan is grey unfinished veneer: tint the substrate to the
        // chosen stained timber, then let its real grain/roughness show through.
        material.color.set(
          id === "walnut"
            ? "#bc8b63"
            : id === "elm"
              ? "#89827a"
              : id === "maple"
                ? "#fff0cf"
                : "#ffffff",
        );
      } else if (
        id.includes("marble") ||
        id === "onyx" ||
        id === "travertine"
      ) {
        scanned(material, assets.marble, false);
        material.color.set(
          id === "black-marble"
            ? "#34383b"
            : id === "onyx"
              ? "#dab477"
              : "#ffffff",
        );
      } else if (!metallic) material.color.set(f.color);
      material.name = `Vertra ${f.name}`;
      return ownedMaterial(material);
    }
    return ownedMaterial(
      new THREE.MeshPhysicalMaterial({
        map: surfaceTexture(
          f.color,
          f.grain
            ? "wood"
            : metallic
              ? "brushed"
              : id.includes("marble") || id === "onyx"
                ? "marble"
                : id === "travertine"
                  ? "stone"
                  : "plain",
          14,
        ),
        roughness: metallic
          ? 0.28
          : f.grain
            ? 0.58
            : id.includes("marble")
              ? 0.23
              : 0.4,
        metalness: metallic ? 0.8 : 0.02,
      }),
    );
  };
  const baseWallMaterial = wallSurface(config.wallFinish);
  const wallMaterial = baseWallMaterial;
  const insetMaterial = ownedMaterial(wallMaterial.clone());
  insetMaterial.color.multiplyScalar(0.94);
  const backing = ownedMaterial(
    new THREE.MeshStandardMaterial({
      color: config.backer === "black" ? "#252b2d" : "#efede6",
      roughness: 0.78,
    }),
  );
  const outerShell = ownedMaterial(
    new THREE.MeshStandardMaterial({
      color: "#cdd1d3",
      roughness: 0.58,
      metalness: 0.25,
    }),
  );
  const darkMaterial = ownedMaterial(
    new THREE.MeshStandardMaterial({
      color: "#20292e",
      roughness: 0.55,
      metalness: 0.3,
    }),
  );
  const metalCache = new Map<string, THREE.MeshStandardMaterial>();
  const metal = (id: string) => {
    const existing = metalCache.get(id);
    if (existing) return existing;
    const m = ownedMaterial(
      new THREE.MeshPhysicalMaterial({
        color: metalColor(id),
        roughnessMap:
          id === "white" || id === "black" ? null : brushedRoughness,
        roughness: id === "white" || id === "black" ? 0.37 : 0.28,
        metalness: id === "white" ? 0 : 0.96,
        anisotropy: 0,
        anisotropyRotation: Math.PI / 2,
        clearcoat: 0.15,
        clearcoatRoughness: 0.25,
      }),
    );
    metalCache.set(id, m);
    return m;
  };
  const floorMap = surfaceTexture(
    floorChoice.color,
    config.floorFinish.includes("wood")
      ? "wood"
      : config.floorFinish === "white-marble"
        ? "marble"
        : "stone",
    39,
  );
  floorMap.repeat.set(Math.max(1, w / 0.3), Math.max(1, d / 1.4));
  const floorMaterial = ownedMaterial(
    new THREE.MeshPhysicalMaterial({
      map: floorMap,
      roughness: config.floorFinish === "white-marble" ? 0.24 : 0.52,
      metalness: 0.04,
    }),
  );
  if (assets) {
    const wood = config.floorFinish.includes("wood");
    scanned(
      floorMaterial,
      wood
        ? config.floorFinish === "dark-wood"
          ? assets.walnut
          : assets.oak
        : config.floorFinish === "white-marble"
          ? assets.marble
          : assets.granite,
      wood,
    );
    floorMaterial.color.set(
      config.floorFinish === "dark-wood"
        ? "#987150"
        : config.floorFinish === "black-granite"
          ? "#333a3c"
          : "#ffffff",
    );
    if (!wood && config.floorFinish !== "white-marble")
      floorMaterial.color
        .set(floorChoice.color)
        .multiplyScalar(config.floorFinish === "black-granite" ? 1.7 : 4);
    floorMaterial.roughness = wood ? 0.5 : 0.36;
    floorMaterial.metalness = 0;
    floorMaterial.clearcoat = wood ? 0.24 : 0.4;
    floorMaterial.clearcoatRoughness = 0.2;
  }
  const ceilingMaterial = ownedMaterial(
    new THREE.MeshStandardMaterial({ color: "#f1f0eb", roughness: 0.45 }),
  );
  const lightColor =
    config.lightingTemperature === "cool"
      ? "#dcecff"
      : config.lightingTemperature === "neutral"
        ? "#f7f7ef"
        : "#fff0cf";
  const lightMaterial = ownedMaterial(
    new THREE.MeshStandardMaterial({
      color: lightColor,
      emissive: lightColor,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
  );
  const glass = ownedMaterial(
    new THREE.MeshPhysicalMaterial({
      color: "#f5fcfa",
      roughness: 0.035,
      metalness: 0,
      transmission: 0.94,
      attenuationColor: "#c7e4db",
      attenuationDistance: 0.5,
      thickness: 0.008,
      ior: 1.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );

  const mesh = (
    name: string,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    parent: THREE.Object3D = group,
  ) => {
    const obj = new THREE.Mesh(ownGeometry(geometry), material);
    obj.name = name;
    obj.castShadow = material !== glass && material !== lightMaterial;
    obj.receiveShadow = true;
    parent.add(obj);
    return obj;
  };
  const box = (
    name: string,
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    material: THREE.Material,
    parent: THREE.Object3D = group,
  ) => {
    const min = Math.min(width, height, depth);
    const geometry =
      min >= 0.005
        ? new RoundedBoxGeometry(
            Math.max(0.001, width),
            Math.max(0.001, height),
            Math.max(0.001, depth),
            2,
            Math.min(0.002, min * 0.15),
          )
        : new THREE.BoxGeometry(
            Math.max(0.001, width),
            Math.max(0.001, height),
            Math.max(0.001, depth),
          );
    if (material.userData.physicalUv) {
      const vertices = geometry.attributes.position,
        normals = geometry.attributes.normal,
        uv = geometry.attributes.uv;
      for (let i = 0; i < vertices.count; i++) {
        const nx = Math.abs(normals.getX(i)),
          ny = Math.abs(normals.getY(i));
        uv.setXY(
          i,
          nx > 0.7 ? vertices.getZ(i) + z : vertices.getX(i) + x,
          ny > 0.7 ? vertices.getZ(i) + z : vertices.getY(i) + y,
        );
      }
    }
    const obj = mesh(name, geometry, material, parent);
    obj.position.set(x, y, z);
    return obj;
  };
  const cylinder = (
    name: string,
    radius: number,
    length: number,
    from: THREE.Vector3,
    to: THREE.Vector3,
    material: THREE.Material,
    parent: THREE.Object3D = group,
  ) => {
    const obj = mesh(
      name,
      new THREE.CylinderGeometry(radius, radius, length, 24),
      material,
      parent,
    );
    obj.position.copy(from).add(to).multiplyScalar(0.5);
    obj.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      to.clone().sub(from).normalize(),
    );
    return obj;
  };
  const rod = (
    name: string,
    from: number[],
    to: number[],
    radius: number,
    material: THREE.Material,
    parent: THREE.Object3D = group,
  ) => {
    const a = new THREE.Vector3(...(from as [number, number, number])),
      b = new THREE.Vector3(...(to as [number, number, number]));
    return cylinder(name, radius, a.distanceTo(b), a, b, material, parent);
  };

  box(
    "Underfloor steel tray",
    w + 0.08,
    0.045,
    d + 0.07,
    0,
    -0.045,
    0,
    metal("stainless"),
  );
  box("Cab floor finish", w, 0.025, d, 0, -0.01, 0, floorMaterial);
  if (config.floorFinish.includes("wood")) {
    for (let x = -w / 2 + 0.18; x < w / 2; x += 0.18)
      box("Floor plank seam", 0.0011, 0.001, d, x, 0.003, 0, darkMaterial);
  } else {
    for (let x = -w / 2 + 0.6; x < w / 2; x += 0.6)
      box("Stone tile grout", 0.0018, 0.001, d, x, 0.003, 0, backing);
    for (let z = -d / 2 + 0.6; z < d / 2; z += 0.6)
      box("Stone tile grout", w, 0.001, 0.0018, 0, 0.003, z, backing);
  }
  box("Back shell", w + 0.05, h, 0.026, 0, h / 2, -d / 2 - 0.026, outerShell);
  box(
    "Left shell",
    0.024,
    h,
    d + 0.026,
    -w / 2 - 0.025,
    h / 2,
    -0.013,
    outerShell,
  );
  box(
    "Right shell",
    0.024,
    h,
    d + 0.026,
    w / 2 + 0.025,
    h / 2,
    -0.013,
    outerShell,
  );

  // Each wall is built in its own local plane, so the same grain/panel logic
  // remains physically consistent for side and rear walls at any cab dimension.
  const wall = (
    name: string,
    width: number,
    x: number,
    z: number,
    rotation: number,
  ) => {
    const wallMaterial =
      name === "Rear wall" && config.rearWallFinish
        ? wallSurface(config.rearWallFinish)
        : baseWallMaterial;
    const wallGroup = new THREE.Group();
    wallGroup.name = name;
    wallGroup.position.set(x, 0, z);
    wallGroup.rotation.y = rotation;
    group.add(wallGroup);
    if (name === "Rear wall" && config.panelStyle === "panoramic") {
      box(
        "Rear panoramic glazing",
        width - 0.08,
        h - 0.12,
        0.008,
        0,
        h / 2,
        -0.006,
        glass,
        wallGroup,
      );
      for (const side of [-1, 1])
        box(
          "Rear glass metal stile",
          0.035,
          h,
          0.032,
          side * (width / 2 - 0.018),
          h / 2,
          0,
          metal(fixture),
          wallGroup,
        );
      for (const y of [0.04, h - 0.04])
        box(
          "Rear glass frame transom",
          width,
          0.06,
          0.032,
          0,
          y,
          0,
          metal(fixture),
          wallGroup,
        );
      return;
    }
    box(
      `${name} backer`,
      width,
      h - 0.018,
      0.017,
      0,
      h / 2,
      -0.014,
      backing,
      wallGroup,
    );
    const margin = 0.045,
      usable = width - margin * 2,
      panelBottom = 0.08,
      panelHeight = h - 0.16;
    if (
      ["vertical", "fluted", "two-tone", "panoramic"].includes(
        config.panelStyle,
      )
    ) {
      const columns =
        config.panelStyle === "fluted"
          ? Math.max(6, Math.round(width / 0.045))
          : config.panelStyle === "two-tone"
            ? 1
            : 3;
      const gap = config.panelStyle === "fluted" ? 0.009 : 0.007;
      const pw = (width - 0.05 - gap * (columns - 1)) / columns;
      for (let i = 0; i < columns; i++)
        box(
          `${name} ${config.panelStyle} panel ${i + 1}`,
          pw,
          panelHeight,
          config.panelStyle === "fluted" ? 0.028 : 0.018,
          -width / 2 + 0.025 + pw / 2 + i * (pw + gap),
          h / 2,
          0.009,
          wallMaterial,
          wallGroup,
        );
      if (config.panelStyle !== "fluted")
        for (const side of [-1, 1])
          box(
            `${name} architectural metal border`,
            0.012,
            panelHeight,
            0.025,
            side * (width / 2 - 0.03),
            h / 2,
            0.02,
            metal(fixture),
            wallGroup,
          );
    } else if (config.panelStyle === "luxury") {
      const rows = 4,
        gap = 0.007,
        rowHeight = (panelHeight - gap * (rows - 1)) / rows;
      for (let row = 0; row < rows; row++)
        box(
          `${name} horizontal luxury panel ${row + 1}`,
          width - 0.025,
          rowHeight,
          0.019,
          0,
          panelBottom + rowHeight / 2 + row * (rowHeight + gap),
          0.005,
          wallMaterial,
          wallGroup,
        );
    } else if (
      config.panelStyle === "melamine" ||
      config.panelStyle === "veneer"
    ) {
      const columns = Math.max(1, Math.round(width / 0.55)),
        gap = 0.0035,
        panelWidth = (width - 0.025 - gap * (columns - 1)) / columns;
      for (let column = 0; column < columns; column++)
        box(
          `${name} full-height panel ${column + 1}`,
          panelWidth,
          panelHeight,
          0.018,
          -width / 2 + 0.0125 + panelWidth / 2 + column * (panelWidth + gap),
          h / 2,
          0.003,
          wallMaterial,
          wallGroup,
        );
    } else {
      const columns = Math.max(1, Math.round(usable / 0.48)),
        colWidth = usable / columns,
        stile = 0.035;
      const divide = h * 0.37;
      box(
        `${name} top rail`,
        width - 0.024,
        0.06,
        0.024,
        0,
        h - 0.065,
        0.008,
        wallMaterial,
        wallGroup,
      );
      box(
        `${name} bottom rail`,
        width - 0.024,
        0.06,
        0.024,
        0,
        0.065,
        0.008,
        wallMaterial,
        wallGroup,
      );
      box(
        `${name} middle rail`,
        width - 0.024,
        0.055,
        0.024,
        0,
        divide,
        0.008,
        wallMaterial,
        wallGroup,
      );
      for (let column = 0; column <= columns; column++)
        box(
          `${name} stile ${column}`,
          stile,
          panelHeight,
          0.024,
          -usable / 2 + column * colWidth,
          h / 2,
          0.008,
          wallMaterial,
          wallGroup,
        );
      for (let column = 0; column < columns; column++) {
        const px = -usable / 2 + (column + 0.5) * colWidth,
          pw = colWidth - stile - 0.006;
        const regions = [
          [0.103, divide - 0.038],
          [divide + 0.038, h - 0.103],
        ];
        regions.forEach(([lo, hi], index) => {
          box(
            `${name} ${config.panelStyle} inset ${column}-${index}`,
            pw,
            hi - lo,
            0.012,
            px,
            (lo + hi) / 2,
            0.001,
            insetMaterial,
            wallGroup,
          );
          if (config.panelStyle === "raised") {
            box(
              `${name} raised hardwood centre ${column}-${index}`,
              pw - 0.032,
              hi - lo - 0.034,
              0.025,
              px,
              (lo + hi) / 2,
              0.009,
              wallMaterial,
              wallGroup,
            );
            const bead = 0.007;
            box(
              `${name} raised moulding top`,
              pw - 0.014,
              bead,
              0.02,
              px,
              hi - 0.009,
              0.013,
              wallMaterial,
              wallGroup,
            );
            box(
              `${name} raised moulding bottom`,
              pw - 0.014,
              bead,
              0.02,
              px,
              lo + 0.009,
              0.013,
              wallMaterial,
              wallGroup,
            );
          }
        });
      }
    }
    box(
      `${name} lower skirting`,
      width,
      0.052,
      0.024,
      0,
      0.027,
      0.012,
      metal(fixture),
      wallGroup,
    );
    box(
      `${name} ceiling reveal`,
      width,
      0.015,
      0.023,
      0,
      h - 0.009,
      0.007,
      darkMaterial,
      wallGroup,
    );
  };
  wall("Rear wall", w, 0, -d / 2, 0);
  wall("Left wall", d, -w / 2, 0, Math.PI / 2);
  wall("Right wall", d, w / 2, 0, -Math.PI / 2);

  if (config.rearFeature !== "none") {
    const mirror = ownedMaterial(
      new THREE.MeshStandardMaterial({
        color: "#d7e3e5",
        metalness: 1,
        roughness: 0.045,
      }),
    );
    const mw = config.rearFeature === "centre-mirror" ? w * 0.28 : w * 0.67;
    const mh = config.rearFeature === "half-mirror" ? h * 0.4 : h * 0.73;
    const my = config.rearFeature === "half-mirror" ? h * 0.67 : h * 0.53;
    if (config.rearFeature === "arch-mirror") {
      const arch = (width: number, height: number) => {
        const sh = new THREE.Shape();
        const r = width / 2;
        sh.moveTo(-r, 0);
        sh.lineTo(r, 0);
        sh.lineTo(r, height - r);
        sh.absarc(0, height - r, r, 0, Math.PI, false);
        sh.lineTo(-r, 0);
        return sh;
      };
      const rim = mesh(
        "Backlit arch mirror halo",
        new THREE.ShapeGeometry(arch(mw + 0.025, mh + 0.025), 64),
        lightMaterial,
      );
      rim.position.set(0, my - mh / 2 - 0.012, -d / 2 + 0.042);
      const face = mesh(
        "Rear arch mirror",
        new THREE.ShapeGeometry(arch(mw, mh), 64),
        mirror,
      );
      face.position.set(0, my - mh / 2, -d / 2 + 0.044);
      face.userData.cabinMirror = true;
    } else {
      box(
        "Rear mirror metal frame",
        mw + 0.018,
        mh + 0.018,
        0.008,
        0,
        my,
        -d / 2 + 0.042,
        metal(fixture),
      );
      const face = box(
        `Rear ${config.rearFeature}`,
        mw,
        mh,
        0.006,
        0,
        my,
        -d / 2 + 0.048,
        mirror,
      );
      face.userData.cabinMirror = true;
    }
  }

  box(
    "Ceiling shell",
    w + 0.065,
    0.024,
    d + 0.075,
    0,
    h + 0.008,
    0,
    outerShell,
  );
  box(
    "Ceiling interior",
    w - 0.01,
    0.016,
    d - 0.008,
    0,
    h - 0.006,
    0,
    ceilingMaterial,
  );
  const ceilingLights = new THREE.Group();
  ceilingLights.name = "Cab ceiling fixtures";
  group.add(ceilingLights);
  if (["linear", "halo", "luminous", "slatted"].includes(config.ceiling)) {
    if (config.ceiling === "luminous")
      box(
        "Luminous ceiling diffuser",
        w - 0.12,
        0.009,
        d - 0.12,
        0,
        h - 0.035,
        0,
        lightMaterial,
        ceilingLights,
      );
    if (config.ceiling === "halo") {
      const radius = Math.min(w, d) * 0.32;
      const ring = mesh(
        "Floating ceiling halo",
        new THREE.TorusGeometry(radius, 0.018, 12, 100),
        lightMaterial,
        ceilingLights,
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = h - 0.045;
      const disc = mesh(
        "Floating halo centre panel",
        new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, 0.012, 96),
        metal(lightFinish),
        ceilingLights,
      );
      disc.position.y = h - 0.02;
    }
    if (config.ceiling === "slatted")
      for (let i = 0; i < Math.max(6, Math.round(w / 0.08)); i++) {
        const count = Math.max(6, Math.round(w / 0.08));
        box(
          "Ceiling architectural slat",
          0.04,
          0.024,
          d - 0.09,
          -w / 2 + 0.06 + (i * (w - 0.12)) / (count - 1),
          h - 0.04,
          0,
          metal(lightFinish),
          ceilingLights,
        );
      }
    if (config.ceiling === "linear" || config.ceiling === "slatted")
      for (const side of [-1, 1])
        box(
          "Ceiling linear light",
          0.022,
          0.006,
          d - 0.15,
          side * w * 0.26,
          h - 0.057,
          0,
          lightMaterial,
          ceilingLights,
        );
  } else if (config.ceiling === "four-spots") {
    for (const x of [-w * 0.28, w * 0.28])
      for (const z of [-d * 0.28, d * 0.28]) {
        const bezel = mesh(
          "Recessed spotlight metal bezel",
          new THREE.CylinderGeometry(0.042, 0.042, 0.012, 40),
          metal(lightFinish),
          ceilingLights,
        );
        bezel.position.set(x, h - 0.017, z);
        const lens = mesh(
          "Recessed spotlight diffuser",
          new THREE.CylinderGeometry(0.031, 0.031, 0.006, 32),
          lightMaterial,
          ceilingLights,
        );
        lens.position.set(x, h - 0.025, z);
      }
  } else if (config.ceiling === "perimeter") {
    for (const side of [-1, 1]) {
      box(
        "Perimeter light side housing",
        0.022,
        0.014,
        d - 0.12,
        side * (w / 2 - 0.07),
        h - 0.02,
        0,
        metal(lightFinish),
        ceilingLights,
      );
      box(
        "Perimeter light side diffuser",
        0.011,
        0.004,
        d - 0.13,
        side * (w / 2 - 0.07),
        h - 0.029,
        0,
        lightMaterial,
        ceilingLights,
      );
      box(
        "Perimeter light end housing",
        w - 0.12,
        0.014,
        0.022,
        0,
        h - 0.02,
        side * (d / 2 - 0.07),
        metal(lightFinish),
        ceilingLights,
      );
      box(
        "Perimeter light end diffuser",
        w - 0.13,
        0.004,
        0.011,
        0,
        h - 0.029,
        side * (d / 2 - 0.07),
        lightMaterial,
        ceilingLights,
      );
    }
  } else if (config.ceiling === "grid") {
    const rows = 3,
      columns = 3;
    for (let row = 0; row < rows; row++)
      for (let column = 0; column < columns; column++) {
        const panelW = (w - 0.14) / columns,
          panelD = (d - 0.14) / rows;
        const x = -w / 2 + 0.07 + (column + 0.5) * panelW,
          z = -d / 2 + 0.07 + (row + 0.5) * panelD;
        box(
          "Grid ceiling light frame",
          panelW - 0.012,
          0.015,
          panelD - 0.012,
          x,
          h - 0.022,
          z,
          metal(lightFinish),
          ceilingLights,
        );
        box(
          "Grid ceiling light diffuser",
          panelW - 0.026,
          0.004,
          panelD - 0.026,
          x,
          h - 0.033,
          z,
          lightMaterial,
          ceilingLights,
        );
      }
  } else {
    const design = ceilingDesigns.find((v) => v.id === config.ceiling);
    const artwork =
      ceilingArtwork[config.ceiling as keyof typeof ceilingArtwork];
    if (!design || !artwork)
      throw new Error("This ceiling pattern is unavailable.");
    const panelW = w - 0.06,
      panelD = d - 0.06;
    const panelMaterial = ownedMaterial(
      new THREE.MeshStandardMaterial({
        color: metalColor(lightFinish),
        metalness: 0.65,
        roughness: 0.3,
        side: THREE.DoubleSide,
      }),
    );
    box(
      "Decorative ceiling panel frame",
      panelW + 0.018,
      0.014,
      panelD + 0.018,
      0,
      h - 0.023,
      0,
      metal(lightFinish),
      ceilingLights,
    );
    box(
      "Decorative ceiling backlight diffuser",
      panelW,
      0.004,
      panelD,
      0,
      h - 0.031,
      0,
      lightMaterial,
      ceilingLights,
    );
    const panel = mesh(
      `${design.code} · ${design.name} ceiling panel`,
      new THREE.PlaneGeometry(panelW, panelD),
      panelMaterial,
      ceilingLights,
    );
    panel.rotation.x = Math.PI / 2;
    panel.position.y = h - 0.037;
    panel.userData = {
      ceilingDesign: design.id,
      code: design.code,
      source: "Supplied ceiling artwork",
      conceptOnly: true,
      artworkGeometry: "smooth vectors",
      ceilingFit: config.ceilingFit,
    };
    const inlayMaterial = ownedMaterial(
      new THREE.MeshStandardMaterial({
        color: lightColor,
        emissive: lightColor,
        emissiveIntensity: 1.1,
        roughness: 0.3,
        side: THREE.DoubleSide,
      }),
    );
    const inlays = mesh(
      `${design.code} smooth backlit inlays`,
      ceilingGeometry(
        design.id,
        "apertures",
        artwork.apertures,
        artwork.bounds,
        panelW,
        panelD,
        config.ceilingFit,
      ),
      inlayMaterial,
      ceilingLights,
    );
    inlays.position.y = h - 0.038;
    const contours = new THREE.LineSegments(
      ownGeometry(
        ceilingGeometry(
          design.id,
          "outline",
          artwork.outline,
          artwork.bounds,
          panelW,
          panelD,
          config.ceilingFit,
        ),
      ),
      ownedMaterial(
        new THREE.LineBasicMaterial({
          color: "#b3a99a",
          transparent: true,
          opacity: 0.7,
          depthWrite: false,
        }),
      ),
    );
    contours.name = `${design.code} vector engraved linework`;
    contours.position.y = h - 0.0385;
    ceilingLights.add(contours);
  }

  const railMaterial = metal(fixture),
    railY = Math.min(1.0, h * 0.46);
  const rail = (
    name: string,
    a: number[],
    b: number[],
    brackets: number[][],
    normals: number[][],
  ) => {
    if (config.handrailProfile === "flat") {
      box(
        name + " flat profile",
        Math.max(0.015, Math.abs(b[0] - a[0])),
        0.045,
        Math.max(0.015, Math.abs(b[2] - a[2])),
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
        (a[2] + b[2]) / 2,
        railMaterial,
      );
    } else rod(name, a, b, 0.017, railMaterial);
    brackets.forEach((p, i) => {
      const n = normals[i];
      rod(
        `${name} bracket`,
        p,
        [p[0] + n[0], p[1] + n[1], p[2] + n[2]],
        0.007,
        railMaterial,
      );
    });
  };
  if (config.handrail !== "none") {
    if (config.handrail !== "left" && config.handrail !== "right")
    rail(
      "Rear handrail",
      [-w / 2 + 0.11, railY, -d / 2 + 0.075],
      [w / 2 - 0.11, railY, -d / 2 + 0.075],
      [
        [-w * 0.25, railY, -d / 2 + 0.075],
        [w * 0.25, railY, -d / 2 + 0.075],
      ],
      [
        [0, 0, -0.052],
        [0, 0, -0.052],
      ],
    );
    if (config.handrail === "three-sided" || config.handrail === "left" || config.handrail === "right")
      for (const side of config.handrail === "left" ? [-1] : config.handrail === "right" ? [1] : [-1, 1])
        rail(
          `${side < 0 ? "Left" : "Right"} handrail`,
          [side * (w / 2 - 0.075), railY, -d / 2 + 0.12],
          [side * (w / 2 - 0.075), railY, d / 2 - 0.28],
          [
            [side * (w / 2 - 0.075), railY, -d * 0.2],
            [side * (w / 2 - 0.075), railY, d * 0.18],
          ],
          [
            [side * 0.052, 0, 0],
            [side * 0.052, 0, 0],
          ],
        );
  }

  const labelMap = (
    text: string,
    background: string,
    color: string,
    width = 128,
    height = 128,
    size = 54,
  ) =>
    canvasTexture(width, height, (ctx) => {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.font = `500 ${size}px Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, width / 2, height / 2);
    });
  const planeLabel = (
    name: string,
    width: number,
    height: number,
    x: number,
    y: number,
    z: number,
    map: THREE.Texture,
    parent: THREE.Object3D,
    unlit = false,
  ) => {
    const material = unlit
      ? ownedMaterial(new THREE.MeshBasicMaterial({ map }))
      : ownedMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.32 }));
    const plane = mesh(
      name,
      new THREE.PlaneGeometry(width, height),
      material,
      parent,
    );
    plane.position.set(x, y, z);
    plane.castShadow = false;
    return plane;
  };
  const button = (
    name: string,
    label: string,
    x: number,
    y: number,
    z: number,
    radius: number,
    parent: THREE.Object3D,
    illuminated = false,
    bezelMaterial: THREE.Material = metal(config.copFinish),
  ) => {
    const surround = mesh(
      `${name} bezel`,
      config.buttonStyle === "square"
        ? new THREE.BoxGeometry(radius * 2 + 0.004, radius * 2 + 0.004, 0.005)
        : new THREE.CylinderGeometry(radius + 0.002, radius + 0.002, 0.005, 28),
      bezelMaterial,
      parent,
    );
    if (config.buttonStyle !== "square") surround.rotation.x = Math.PI / 2;
    surround.position.set(x, y, z);
    const faceMaterial = ownedMaterial(
      new THREE.MeshStandardMaterial({
        map: labelMap(
          label,
          illuminated ? "#c5af73" : "#e9eceb",
          "#203038",
          128,
          128,
          label.length > 1 ? 40 : 57,
        ),
        roughness: 0.32,
        emissive: illuminated ? "#d1b760" : "#000000",
        emissiveIntensity: illuminated ? 0.18 : 0,
      }),
    );
    const face = mesh(
      `${name} tactile face`,
      config.buttonStyle === "square"
        ? new THREE.PlaneGeometry(radius * 2, radius * 2)
        : new THREE.CircleGeometry(radius, 28),
      faceMaterial,
      parent,
    );
    face.position.set(x, y, z + 0.0033);
  };
  const cop = new THREE.Group();
  cop.name = `${config.copStyle} operating panel`;
  cop.position.set(
    config.copSide === "left" ? -w / 2 + 0.04 : w / 2 - 0.04,
    0,
    d / 2 - Math.min(0.26, d * 0.32),
  );
  cop.rotation.y = config.copSide === "left" ? Math.PI / 2 : -Math.PI / 2;
  group.add(cop);
  const horizontal = config.copStyle === "horizontal";
  const copWidth = horizontal
    ? Math.min(0.56, d - 0.13)
    : config.copStyle === "slim"
      ? 0.092
      : config.copStyle === "full-height"
        ? 0.19
        : 0.17;
  const columns = horizontal
    ? Math.min(5, config.stops)
    : config.copStyle === "slim"
      ? 1
      : 2;
  const rows = Math.ceil(config.stops / columns);
  const panelHeight = horizontal
    ? 0.19 + rows * 0.044
    : config.copStyle === "full-height"
      ? Math.min(h - 0.18, 1.95)
      : config.copStyle === "touchscreen"
        ? 0.67
        : Math.min(1.2, 0.45 + rows * 0.041);
  const panelY =
    config.copStyle === "full-height"
      ? h / 2
      : horizontal
        ? Math.min(1, h * 0.55)
        : Math.min(h * 0.54, 1.18);
  const glassPanel = (id: string) =>
    ownedMaterial(
      new THREE.MeshStandardMaterial({
        color: id === "white-glass" ? "#f0eee7" : "#152126",
        metalness: 0.3,
        roughness: 0.13,
      }),
    );
  box(
    "COP metal faceplate",
    copWidth,
    panelHeight,
    0.012,
    0,
    panelY,
    0,
    config.copStyle.includes("glass")
      ? glassPanel(config.copStyle)
      : metal(config.copFinish),
    cop,
  );
  planeLabel(
    "Vertra COP wordmark",
    copWidth * (horizontal ? 0.32 : 0.79),
    0.023,
    horizontal ? -copWidth * 0.26 : 0,
    panelY + panelHeight / 2 - (horizontal ? 0.035 : 0.044),
    0.007,
    labelMap("VERTRA", "#dbe0e0", "#28373c", 512, 100, 63),
    cop,
  );
  const screenTexture = canvasTexture(320, 480, (ctx) => {
    const bg = ctx.createLinearGradient(0, 0, 0, 480);
    bg.addColorStop(0, "#182c39");
    bg.addColorStop(1, "#07151f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 320, 480);
    ctx.textAlign = "center";
    ctx.fillStyle = "#e8bb64";
    ctx.font = "600 34px Arial";
    ctx.fillText("VERTRA", 160, 63);
    ctx.fillStyle = "#eff8fa";
    ctx.font = "300 156px Arial";
    ctx.fillText("1", 160, 236);
    ctx.fillStyle = "#8fb7bc";
    ctx.font = "25px Arial";
    ctx.fillText("GROUND FLOOR", 160, 287);
    ctx.strokeStyle = "#66808b";
    ctx.beginPath();
    ctx.moveTo(30, 319);
    ctx.lineTo(290, 319);
    ctx.stroke();
    ctx.fillStyle = "#d9e8ec";
    ctx.font = "23px Arial";
    ctx.fillText("READY", 160, 367);
    ctx.font = "20px Arial";
    ctx.fillText("↑    SELECT FLOOR", 160, 425);
  });
  if (config.copStyle === "touchscreen") {
    planeLabel(
      "Touchscreen illuminated display",
      0.134,
      0.31,
      0,
      panelY + 0.065,
      0.0075,
      screenTexture,
      cop,
      true,
    );
    button("Alarm", "!", -0.041, panelY - 0.225, 0.01, 0.012, cop);
    button("Door open", "‹ ›", 0.041, panelY - 0.225, 0.01, 0.012, cop);
  } else {
    // A full-height faceplate does not move its controls up to the ceiling or
    // its alarm down to the floor. Keep the working cluster at normal height.
    const controlHeight =
        config.copStyle === "full-height"
          ? Math.min(1.2, 0.45 + rows * 0.041)
          : panelHeight,
      controlY =
        config.copStyle === "full-height" ? Math.min(h * 0.54, 1.18) : panelY;
    planeLabel(
      "COP floor indicator",
      copWidth * (horizontal ? 0.3 : 0.65),
      horizontal ? 0.045 : 0.076,
      horizontal ? copWidth * 0.26 : 0,
      controlY + controlHeight / 2 - (horizontal ? 0.035 : 0.115),
      0.0075,
      labelMap("↑ 1", "#101e27", "#bed8d6", 240, 160, 89),
      cop,
      true,
    );
    const columnCount = columns;
    for (let index = 0; index < config.stops; index++) {
      const x = horizontal
        ? ((index % columnCount) - (columnCount - 1) / 2) * 0.045
        : columnCount === 1
          ? 0
          : index % 2 === 0
            ? -0.035
            : 0.035;
      const y =
        controlY +
        controlHeight / 2 -
        (horizontal ? 0.1 : 0.205) -
        Math.floor(index / columnCount) * 0.041;
      button(
        `Floor ${index + 1}`,
        String(index + 1),
        x,
        y,
        0.01,
        0.012,
        cop,
        index === 0,
      );
    }
    button(
      "Alarm",
      "!",
      columnCount === 1 ? 0 : -0.035,
      controlY - controlHeight / 2 + 0.058,
      0.01,
      0.01,
      cop,
    );
    if (columnCount === 2)
      button(
        "Door open",
        "‹ ›",
        0.035,
        controlY - controlHeight / 2 + 0.058,
        0.01,
        0.01,
        cop,
      );
  }
  for (const x of [-copWidth / 2 + 0.012, copWidth / 2 - 0.012])
    for (const y of [
      panelY - panelHeight / 2 + 0.014,
      panelY + panelHeight / 2 - 0.014,
    ]) {
      const screw = mesh(
        "COP countersunk screw",
        new THREE.CircleGeometry(0.0022, 12),
        darkMaterial,
        cop,
      );
      screw.position.set(x, y, 0.0065);
    }

  // Front jambs and header form a complete, physically open cab entrance.
  const jambWidth = 0.043,
    entranceWidth = Math.max(0.42, w - 0.105),
    entranceHeight = h - 0.095;
  const frontZ = d / 2 + 0.01;
  for (const side of [-1, 1]) {
    box(
      `${side < 0 ? "Left" : "Right"} entrance jamb`,
      jambWidth,
      h + 0.036,
      0.09,
      side * (w / 2 + 0.009),
      h / 2,
      frontZ,
      metal(config.gateFinish),
    );
    box(
      "Entrance jamb inner reveal",
      0.014,
      entranceHeight,
      0.025,
      (side * entranceWidth) / 2,
      entranceHeight / 2,
      frontZ - 0.019,
      metal(config.gateFinish),
    );
  }
  box(
    "Entrance header",
    w + 0.064,
    0.076,
    0.09,
    0,
    h - 0.006,
    frontZ,
    metal(config.gateFinish),
  );
  box(
    "Entrance sill",
    w + 0.06,
    0.023,
    0.108,
    0,
    -0.004,
    frontZ,
    metal(config.gateFinish),
  );
  box(
    "Gate sill track",
    entranceWidth,
    0.002,
    0.004,
    0,
    0.009,
    frontZ - 0.021,
    darkMaterial,
  );
  box(
    "Gate upper track",
    entranceWidth,
    0.022,
    0.034,
    0,
    entranceHeight + 0.017,
    frontZ - 0.015,
    metal(config.gateFinish),
  );

  const gate = new THREE.Group();
  gate.name = `${config.gateStyle} cabin gate`;
  group.add(gate);
  const gateMetal = metal(config.gateFinish);
  const decorateDoor = (
    parent: THREE.Object3D,
    width: number,
    height: number,
    z: number,
    mat: THREE.Material,
  ) => {
    if (config.doorPattern === "plain") return;
    if (config.doorPattern === "vertical-lines")
      for (const q of [0.28, 0.36, 0.72])
        rod(
          "Door linear inlay",
          [width * q, 0.12, z],
          [width * q, height - 0.12, z],
          0.002,
          mat,
          parent,
        );
    if (config.doorPattern === "geometric")
      for (const fraction of [0.27, 0.5, 0.73]) {
        const cy = height * fraction,
          cx = width / 2,
          rx = width * 0.32,
          ry = height * 0.1;
        const points = [
          [cx, cy + ry, z],
          [cx + rx, cy, z],
          [cx, cy - ry, z],
          [cx - rx, cy, z],
          [cx, cy + ry, z],
        ];
        for (let i = 1; i < points.length; i++)
          rod(
            "Door geometric inlay",
            points[i - 1],
            points[i],
            0.002,
            mat,
            parent,
          );
      }
    if (config.doorPattern === "wave")
      for (const offset of [-0.08, 0, 0.08]) {
        const points = Array.from(
          { length: 40 },
          (_, i) =>
            new THREE.Vector3(
              width * (0.5 + Math.sin((i / 39) * Math.PI * 2) * 0.2) + offset,
              0.1 + ((height - 0.2) * i) / 39,
              z,
            ),
        );
        mesh(
          "Door flowing wave inlay",
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(points),
            64,
            0.0018,
            5,
            false,
          ),
          mat,
          parent,
        );
      }
  };
  const gateLeaf = (
    name: string,
    width: number,
    height: number,
    parent: THREE.Object3D,
  ) => {
    box(
      `${name} infill`,
      Math.max(0.02, width - 0.016),
      height - 0.022,
      0.009,
      width / 2,
      height / 2,
      0,
      config.gatePanel === "glass" ? glass : gateMetal,
      parent,
    );
    for (const px of [0.007, width - 0.007])
      box(
        `${name} vertical stile`,
        0.014,
        height,
        0.019,
        px,
        height / 2,
        0.001,
        gateMetal,
        parent,
      );
    for (const py of [0.009, height - 0.009])
      box(
        `${name} horizontal rail`,
        width,
        0.018,
        0.02,
        width / 2,
        py,
        0.001,
        gateMetal,
        parent,
      );
    if (config.gatePanel === "glass")
      box(
        `${name} glass safety band`,
        width - 0.02,
        0.009,
        0.001,
        width / 2,
        height * 0.48,
        0.006,
        gateMetal,
        parent,
      );
    decorateDoor(
      parent,
      width,
      height,
      0.011,
      metal(config.gateFinish === "black" ? "champagne" : "black"),
    );
  };
  let animateGate: (open: number) => void;
  const clampOpen = (n: number) =>
    Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0));
  { // Automatic sliding cabin entrance.
    const leafWidth = entranceWidth / 2,
      leafHeight = entranceHeight - 0.018;
    const left = new THREE.Group(),
      right = new THREE.Group();
    left.name = "Sliding gate left leaf";
    right.name = "Sliding gate right leaf";
    gate.add(left, right);
    gateLeaf("Left sliding gate", leafWidth, leafHeight, left);
    gateLeaf("Right sliding gate", leafWidth, leafHeight, right);
    left.position.set(-entranceWidth / 2, 0.018, frontZ - 0.025);
    right.position.set(0, 0.018, frontZ - 0.008);
    animateGate = (open: number) => {
      const t = clampOpen(open);
      left.position.x = -entranceWidth / 2 - leafWidth * t;
      right.position.x = leafWidth * t;
    };
  }

  const landing = new THREE.Group();
  landing.name = "Landing entrance assembly";
  group.add(landing);
  const landingZ = frontZ + 0.125,
    landingHeight = entranceHeight + 0.045,
    landingWidth = entranceWidth + 0.018;
  const landingMaterial = ["walnut", "oak"].includes(config.landingFinish)
    ? wallSurface(config.landingFinish)
    : metal(config.landingFinish);
  let animateLanding: (open: number) => void = () => {};
  if (config.landingStyle !== "none") {
    for (const side of [-1, 1])
      box(
        "Landing door frame jamb",
        0.036,
        landingHeight + 0.056,
        0.065,
        side * (landingWidth / 2 + 0.018),
        landingHeight / 2,
        landingZ,
        landingMaterial,
        landing,
      );
    box(
      "Landing door frame header",
      landingWidth + 0.072,
      0.045,
      0.065,
      0,
      landingHeight + 0.01,
      landingZ,
      landingMaterial,
      landing,
    );
    box(
      "Landing threshold",
      landingWidth + 0.07,
      0.018,
      0.08,
      0,
      -0.008,
      landingZ,
      metal("stainless"),
      landing,
    );
    if (
      ["sliding", "vision", "full-glass", "designer"].includes(
        config.landingStyle,
      )
    ) {
      const left = new THREE.Group(),
        right = new THREE.Group();
      left.name = "Landing sliding left";
      right.name = "Landing sliding right";
      landing.add(left, right);
      for (const [i, leaf] of [left, right].entries()) {
        const lw = landingWidth / 2 - 0.002,
          lh = landingHeight - 0.018;
        if (
          config.landingStyle === "vision" ||
          config.landingStyle === "full-glass"
        ) {
          const border =
            config.landingStyle === "full-glass" ? 0.045 : lw * 0.35;
          box(
            "Landing glazed panel",
            lw - border * 2,
            lh - 0.24,
            0.009,
            lw / 2,
            lh / 2,
            0.005,
            glass,
            leaf,
          );
          for (const side of [-1, 1])
            box(
              "Landing vision side stile",
              border,
              lh,
              0.024,
              side < 0 ? border / 2 : lw - border / 2,
              lh / 2,
              0,
              landingMaterial,
              leaf,
            );
          for (const y of [0.06, lh - 0.06])
            box(
              "Landing vision end rail",
              lw,
              0.12,
              0.024,
              lw / 2,
              y,
              0,
              landingMaterial,
              leaf,
            );
        } else
          box(
            `${i ? "Right" : "Left"} landing sliding panel`,
            lw,
            lh,
            0.027,
            lw / 2,
            lh / 2,
            0,
            landingMaterial,
            leaf,
          );
        if (
          config.landingStyle === "designer" ||
          (config.landingStyle === "sliding" && config.doorPattern !== "plain")
        )
          decorateDoor(
            leaf,
            lw,
            lh,
            0.017,
            metal(config.landingFinish === "black" ? "champagne" : "black"),
          );
      }
      left.position.set(-landingWidth / 2, 0, landingZ);
      right.position.set(0, 0, landingZ + 0.006);
      animateLanding = (open: number) => {
        const t = clampOpen(open);
        left.position.x = -landingWidth / 2 - (landingWidth / 2) * t;
        right.position.x = (landingWidth / 2) * t;
      };
    }
  }

  // A small landing station remains visible even when no landing leaf is selected.
  const hall = new THREE.Group();
  hall.name = `${config.hallStyle} hall call station`;
  hall.position.set(
    w / 2 + 0.112,
    1.13,
    config.landingStyle === "none" ? frontZ + 0.014 : landingZ + 0.04,
  );
  group.add(hall);
  const hallMetal = metal(config.hallFinish);
  box(
    "Hall call mounting bridge",
    0.115,
    0.024,
    0.021,
    -0.044,
    0,
    -0.012,
    metal(config.gateFinish),
    hall,
  );
  if (config.hallStyle === "round" || config.hallStyle === "halo") {
    const plate = mesh(
      "Round hall call faceplate",
      new THREE.CylinderGeometry(0.046, 0.046, 0.008, 40),
      hallMetal,
      hall,
    );
    plate.rotation.x = Math.PI / 2;
    button("Hall call", "↑", 0, 0, 0.007, 0.021, hall, false, hallMetal);
    if (config.hallStyle === "halo") {
      const ring = mesh(
        "Hall halo illuminated ring",
        new THREE.TorusGeometry(0.035, 0.0025, 8, 64),
        lightMaterial,
        hall,
      );
      ring.position.z = 0.008;
    }
  } else {
    const digital = ["digital", "black-glass", "white-glass"].includes(
      config.hallStyle,
    );
    box(
      "Hall call faceplate",
      config.hallStyle === "slim" ? 0.045 : 0.074,
      digital ? 0.23 : 0.13,
      0.009,
      0,
      0,
      0,
      config.hallStyle.includes("glass")
        ? glassPanel(config.hallStyle)
        : hallMetal,
      hall,
    );
    if (digital)
      planeLabel(
        "Hall digital floor indicator",
        0.052,
        0.056,
        0,
        0.057,
        0.005,
        labelMap("1 ↑", "#172934", "#e8c983", 180, 180, 78),
        hall,
        true,
      );
    button(
      "Hall call up",
      "↑",
      0,
      digital ? -0.016 : 0.028,
      0.009,
      0.014,
      hall,
      false,
      hallMetal,
    );
    button(
      "Hall call down",
      "↓",
      0,
      digital ? -0.064 : -0.028,
      0.009,
      0.014,
      hall,
      false,
      hallMetal,
    );
  }
  // Expose neutral animations. The renderer owns interpolation and reduced-motion.
  animateGate(0);
  animateLanding(0);
  group.userData = {
    units: "metres",
    conceptOnly: true,
    width: w,
    depth: d,
    height: h,
    entrance: "+Z",
  };
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    group.removeFromParent();
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
    group.clear();
    geometries.clear();
    materials.clear();
    textures.clear();
  };
  return { group, animateGate, animateLanding, dispose };
}
