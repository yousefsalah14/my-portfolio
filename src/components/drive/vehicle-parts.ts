import {
  AddOperation,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CubeTexture,
  CylinderGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type Scene,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// A tiny reflection cube gives paint and glass moving highlights without rendering the city twice.
function surroundings() {
  const faces = Array.from({ length: 6 }, (_, i) => {
    const face = document.createElement("canvas");
    face.width = face.height = 128;
    const ctx = face.getContext("2d")!;
    const sky = ctx.createLinearGradient(0, 0, 0, 128);
    sky.addColorStop(0, "#769cbd");
    sky.addColorStop(0.38, "#fcdec8");
    sky.addColorStop(0.51, "#d7886d");
    sky.addColorStop(0.55, "#3e454e");
    sky.addColorStop(1, "#151724");
    const overhead = ctx.createLinearGradient(5, 0, 120, 128);
    overhead.addColorStop(0, "#769cbd");
    overhead.addColorStop(0.45, "#233c58");
    overhead.addColorStop(0.5, "#243f5c");
    overhead.addColorStop(0.515, "#6588a8");
    overhead.addColorStop(1, "#769cbd");
    ctx.fillStyle = i === 2 ? overhead : i === 3 ? "#151724" : sky;
    ctx.fillRect(0, 0, 128, 128);
    if (i !== 2 && i !== 3) {
      ctx.fillStyle = "#202c3c";
      for (let x = 0; x < 128; x += 8) ctx.fillRect(x, 58 + 6 * Math.sin(i + x * 2), 8, 16);
      ctx.fillStyle = "#fffbec";
      ctx.fillRect(12, 24, 104, 7);
      ctx.fillRect(18, 35, 92, 2);
    }
    return face;
  });
  const cube = new CubeTexture(faces);
  cube.colorSpace = SRGBColorSpace;
  cube.needsUpdate = true;
  return cube;
}

export function lightVehicles(scene: Scene) {
  const sun = new DirectionalLight(0xffe2bf, 2.25);
  sun.position.set(-5, 7, 3);
  const rim = new DirectionalLight(0xb6eaff, 2.4);
  rim.position.set(4, 3, -5);
  scene.add(new HemisphereLight(0xf1f8ff, 0x958293, 1.55), sun, rim);
}

export function createFinishes() {
  const sky = surroundings();
  function gloss(specular: number, shininess: number, reflectivity: number) {
    return new MeshPhongMaterial({
      vertexColors: true,
      specular,
      shininess,
      envMap: sky,
      combine: AddOperation,
      reflectivity,
    });
  }
  const paint = gloss(0xb4c0c8, 66, 0.12);
  const glass = gloss(0xbbdfff, 105, 0.36);
  const satin = new MeshPhongMaterial({ vertexColors: true, specular: 0x333947, shininess: 22 });
  const brake = new MeshBasicMaterial({ vertexColors: true });
  const materials = { paint, glass, satin, brake };
  return {
    materials,
    dispose() {
      for (const material of Object.values(materials)) material.dispose();
      sky.dispose();
    },
  };
}

type Finish = keyof ReturnType<typeof createFinishes>["materials"];
type Point = [number, number, number];
type Section = [z: number, halfWidth: number, top: number, bottom: number];
type Batch = { positions: number[]; normals: number[]; colors: number[]; indices: number[] };

// Local -Z points towards the nose. Batch all fixed parts by finish, keeping the wheels independent.
export class Body {
  private batches = new Map<Finish, Batch>();
  private color = new Color();
  private add(geometry: BufferGeometry, color: number, finish: Finish, x: number, y: number, z: number) {
    let batch = this.batches.get(finish);
    if (!batch) {
      batch = { positions: [], normals: [], colors: [], indices: [] };
      this.batches.set(finish, batch);
    }
    const base = batch.positions.length / 3;
    const { position, normal } = geometry.attributes;
    const { r, g, b } = this.color.setHex(color);
    for (let i = 0; i < position.count; i++) {
      batch.positions.push(x + position.getX(i), y + position.getY(i), z + position.getZ(i));
      batch.normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      batch.colors.push(r, g, b);
    }
    const index = geometry.index;
    for (let i = 0; i < (index?.count ?? position.count); i++)
      batch.indices.push(base + (index ? index.getX(i) : i));
    geometry.dispose();
  }

  // Loft rounded cross sections along the chassis. A lower power gives a sharper shoulder.
  shell(sections: Section[], color: number, power = 0.56, finish: Finish = "paint", taper = 0) {
    const points: number[] = [],
      indices: number[] = [];
    const count = 32;
    const curve = (x: number) => Math.sign(x) * Math.abs(x) ** power;
    for (const [z, width, top, base] of sections) {
      const row = points.length / 3;
      for (let i = 0; i < count; i++) {
        const a = (i * Math.PI * 2) / count;
        const h = (curve(Math.sin(a)) + 1) / 2;
        points.push(width * curve(Math.cos(a)) * (1 - taper * h), base + (top - base) * h, z);
        if (row) {
          const a = row + i,
            b = row + ((i + 1) % count);
          indices.push(a - count, b - count, b, a - count, b, a);
        }
      }
    }
    // Split end faces so bumper normals stay independent of the fenders.
    for (const end of [false, true]) {
      const offset = end ? (sections.length - 1) * count * 3 : 0;
      const edge = points.length / 3;
      points.push(...points.slice(offset, offset + count * 3));
      for (let i = 1; i < count - 1; i++)
        indices.push(edge, edge + i + (end ? 0 : 1), edge + i + (end ? 1 : 0));
    }
    const shape = new BufferGeometry();
    shape.setAttribute("position", new Float32BufferAttribute(points, 3));
    shape.setIndex(indices);
    shape.computeVertexNormals();
    this.add(shape, color, finish, 0, 0, 0);
  }

  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    round = 0,
    finish: Finish = "satin",
    angle = 0,
  ) {
    const shape = round ? new RoundedBoxGeometry(w, h, d, 1, round) : new BoxGeometry(w, h, d);
    if (angle) shape.rotateZ(angle);
    this.add(shape, color, finish, x, y, z);
  }

  oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    finish: Finish = "paint",
  ) {
    this.add(new SphereGeometry(1, 20, 12).scale(w / 2, h / 2, d / 2), color, finish, x, y, z);
  }

  rod(a: Point, b: Point, radius: number, color: number, finish: Finish = "satin") {
    const delta = new Vector3(...b).sub(new Vector3(...a));
    const cylinder = new CylinderGeometry(radius, radius, delta.length(), 12);
    cylinder.rotateX(Math.PI / 2);
    cylinder.lookAt(delta);
    this.add(cylinder, color, finish, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  }

  tire(radius: number, width: number) {
    const edge = width / 2;
    const contour = [
      [0.005, -edge * 0.94],
      [0.77, -edge],
      [0.91, -edge],
      [0.98, -edge * 0.88],
      [1, -edge * 0.68],
      [1, edge * 0.68],
      [0.98, edge * 0.88],
      [0.91, edge],
      [0.77, edge],
      [0.005, edge * 0.94],
    ];
    const shape = new LatheGeometry(
      contour.map(([r, y]) => new Vector2(r * radius, y)),
      36,
    );
    this.add(shape.rotateZ(Math.PI / 2), 0x171a20, "satin", 0, 0, 0);
  }

  build(materials: ReturnType<typeof createFinishes>["materials"]) {
    const group = new Group();
    for (const [finish, data] of this.batches) {
      const geo = new BufferGeometry();
      geo.setAttribute("position", new Float32BufferAttribute(data.positions, 3));
      geo.setAttribute("normal", new Float32BufferAttribute(data.normals, 3));
      geo.setAttribute("color", new Float32BufferAttribute(data.colors, 3));
      geo.setIndex(data.indices);
      group.add(new Mesh(geo, materials[finish]));
    }
    this.batches.clear();
    return group;
  }
}

export function contactShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d")!;
  ctx.filter = "blur(7px)";
  ctx.fillStyle = "#060913ec";
  ctx.fillRect(13, 12, 70, 72);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}
