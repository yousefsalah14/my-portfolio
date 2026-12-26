import {
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  OrthographicCamera,
  Color,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  WebGLRenderer,
  Fog,
  NearestFilter,
} from "three";
import { Geometry, center, ink, ivory, mint, teal } from "./geometry";
import { landmarks } from "./landmarks";
import { createBillboards } from "./billboards";
import type { RoadRow } from "./traffic";
import type { Ghost } from "./lap";
import {
  barrier,
  roadEdge,
  laneWidth,
  outerLane,
  gateOffset,
  driveCopy,
  leg,
  numberLabel,
  vehicles,
  type roadPickups,
  type Stop,
  type Vehicle,
} from "./route";
import { buildVehicle } from "./vehicles";
import { createFinishes, lightVehicles, contactShadow } from "./vehicle-parts";
import type { Locale } from "@/lib/locale";

function drawGantry(
  ctx: CanvasRenderingContext2D,
  title: string,
  index: number,
  locale: Locale,
  font: string,
) {
  const { width, height } = ctx.canvas;
  const rtl = locale === "ar";
  const block = 162,
    edge = 14;
  ctx.fillStyle = "#0a1823";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#20444a";
  ctx.fillRect(6, 6, width - 12, height - 12);
  ctx.fillStyle = "#142a34";
  ctx.fillRect(10, 10, width - 20, height - 20);
  ctx.fillStyle = "#54f1ce";
  ctx.fillRect(rtl ? width - block - edge : edge, edge, block, height - 2 * edge);
  ctx.fillStyle = "#0c272f";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 91px " + font;
  ctx.fillText(
    numberLabel(index + 1),
    rtl ? width - block / 2 - edge : block / 2 + edge,
    height * 0.52,
    block - 24,
  );
  // Leave room for a chequered flag opposite the station number.
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 8; j++) {
      if ((i + j) % 2) continue;
      ctx.fillStyle = "rgba(110,238,212," + (0.65 - i * 0.13) + ")";
      ctx.fillRect(rtl ? edge + i * 20 : width - edge - (i + 1) * 20, height / 2 - 80 + j * 20, 20, 20);
    }
  ctx.fillStyle = "#fff9ee";
  ctx.direction = rtl ? "rtl" : "ltr";
  const available = width - block - 80 - 6 * edge;
  const fontSize = rtl ? 101 : 98;
  ctx.font = "700 " + fontSize + "px " + font;
  const fit = Math.min(1, available / ctx.measureText(title).width);
  ctx.font = "700 " + Math.floor(fontSize * fit) + "px " + font;
  const metrics = ctx.measureText(title);
  ctx.fillText(
    title,
    width / 2 + ((rtl ? -1 : 1) * (block - 80)) / 2,
    (height + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2,
  );
}

function drawToken(ctx: CanvasRenderingContext2D, id: string) {
  if (id === "star") {
    const star = new Path2D("M64 5 82 43 123 49 93 79 101 120 64 100 27 120 35 79 5 49 46 43Z");
    ctx.lineJoin = "round";
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#743819";
    ctx.stroke(star);
    ctx.fillStyle = "#ffbd2e";
    ctx.fill(star);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#fff6af";
    ctx.stroke(star);
    ctx.fillStyle = "#fff099";
    ctx.fill(new Path2D("M64 14 64 66 12 51 49 46Z M64 66 93 110 64 96Z"));
    return;
  }
  ctx.fillStyle = "#112534";
  ctx.beginPath();
  ctx.arc(64, 64, 61, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#55e5bd";
  ctx.lineWidth = 6;
  ctx.setLineDash([37, 10]);
  ctx.stroke();
  const pixel = (shape: string, color: string) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(shape));
  };
  if (id === "about") {
    pixel("M15 55L64 30L113 55L64 79Z M103 55h6v34h-6Z", "#47e1c5");
    pixel("M34 70L64 86L94 70V87L64 103L34 87Z", "#fff6df");
  } else if (id === "projects") {
    pixel("M25 36H35V25H65V36H76V61H66V70L101 105H84L75 96L68 103L57 92L63 86L51 74H35V64H25Z", "#ffc963");
    pixel("M40 40H60V59H40Z", "#162a39");
  } else if (id === "skills") {
    pixel("M24 44L64 23L104 44L64 64Z", "#99fff2");
    pixel("M24 51L60 70V109L24 88Z", "#35baee");
    pixel("M104 51L68 70V109L104 88Z", "#3479d8");
  } else {
    const marks: Record<string, string> = { roles: "★", services: "</>", testimonials: "♥", contact: "@" };
    ctx.fillStyle = "#ffcf70";
    ctx.font = "bold 63px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(marks[id] ?? "◆", 64, 66, 91);
  }
}

function sky(night: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 222);
  gradient.addColorStop(0, night ? "#060e24" : "#142338");
  gradient.addColorStop(0.43, night ? "#1c2556" : "#436178");
  gradient.addColorStop(0.82, night ? "#674f95" : "#ff976d");
  gradient.addColorStop(1, night ? "#ec88ab" : "#ffe2ac");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 512);
  let seed = 26;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  ctx.fillStyle = "#eefff8b5";
  for (let n = 0; n < 130; n++) ctx.fillRect(rand() * 1024, rand() * 136, 1.4, 1.4);
  ctx.fillStyle = night ? "#c79fff23" : "#ffdeb044";
  for (let n = 0; n < 42; n++) ctx.fillRect(rand() * 1024, 105 + rand() * 90, rand() * 96, 3);
  ctx.fillStyle = night ? "#d5fbff" : "#ffdb8d";
  ctx.beginPath();
  ctx.arc(430, 141, night ? 28 : 38, 0, Math.PI * 2);
  ctx.fill();
  if (night) {
    ctx.fillStyle = "#a6dbee";
    for (const [x, y, r] of [
      [419, 135, 6],
      [440, 151, 4],
      [430, 122, 3],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "#f59a75";
    for (let n = 0; n < 4; n++) ctx.fillRect(390, 143 + n * 9, 80, n + 1);
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let x = 0; x < 1024;) {
      const w = rand() * 17 + 6,
        y = 157 + rand() * 33 + layer * 15;
      ctx.fillStyle = night ? (layer ? "#151832" : "#312753") : layer ? "#845d62" : "#b57068";
      ctx.fillRect(x, y, w, 232 - y);
      ctx.fillRect(x + 3, y - 4, w * 0.6, 7);
      ctx.fillStyle = night && w < 13 ? "#79fff3" : "#ffd28b";
      for (let j = 0; j < 5; j++) ctx.fillRect(x + rand() * (w - 3), y + rand() * 29, 2, 2);
      x += w;
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = NearestFilter;
  return texture;
}

const billboardDistances = [24, 37, 89, 146, 203, 263, 316, 412];

function track(g: Geometry, start: number, end: number) {
  function stripe(a: number, b: number, left: number, right: number, y: number, t: number, color: number) {
    g.face(
      [center(a) + left, y, a],
      [center(b) + left, y, b],
      [center(b) + right, t, b],
      [center(a) + right, t, a],
      color,
    );
  }
  for (let i = -12; i < end; i += 2) {
    const a = start + i,
      b = a + 2;
    stripe(a, b, -barrier, barrier, 0, 0, 0x383c48);
    for (const side of [-1, 1]) {
      stripe(a, b, side * (roadEdge + 0.2), side * (roadEdge + 0.85), 0.01, 0.01, i % 4 ? teal : ivory);
      stripe(a, b, side * (roadEdge + 0.85), side * barrier, 0.01, 0.01, 0x17786f);
      stripe(a, b, side * barrier, side * barrier, 0, 0.76, ink);
      stripe(a, b, side * (barrier - 0.01), side * (barrier - 0.01), 0.47, 0.67, i % 8 ? teal : ivory);
      stripe(a, b, side * barrier, side * (barrier + 0.31), 0.76, 0.76, 0x526471);
      stripe(a, b, side * roadEdge, side * (roadEdge + 0.1), 0.01, 0.01, ivory);
      if (i % 6 === 0) {
        for (let lane = 0; lane < outerLane; lane++) {
          const line = (lane + 0.5) * laneWidth;
          stripe(a, b, side * (line - 0.06), side * (line + 0.06), 0.01, 0.01, 0xd8d6c3);
        }
      }
      if (i % 10 === 0) {
        const x = center(a) + side * (barrier + 0.15);
        g.box(x, 0, a, 0.23, 1.1, 0.23, ink);
        g.box(x, 1.1, a, 0.24, 0.2, 0.24, mint);
      }
      if (
        i > 0 &&
        i % 32 === 0 &&
        !billboardDistances.some((at, n) => (n % 2 ? 1 : -1) === side && at >= i && at - i < 22)
      ) {
        const x = center(a) + side * (barrier + 1.3);
        g.box(x, -1.1, a, 0.18, 7.7, 0.18, ink);
        g.box(x, 6.5, a, 1.9, 0.9, 0.35, ink);
        for (let k = -1; k <= 1; k++) g.box(x + k * 0.54, 6.62, a - 0.2, 0.43, 0.56, 0.1, ivory);
      }
    }
  }
}

export function createScene(
  canvas: HTMLCanvasElement,
  stops: Stop[],
  locale: Locale,
  course: ReturnType<typeof roadPickups>[],
) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(53, 1, 0.3, 176);
  const paint = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const gridLines = new Geometry();
  for (const lane of [-1, 0, 1]) {
    const x = lane * laneWidth;
    const color = lane ? ivory : teal;
    gridLines.box(x, 0.018, 2.8, 3.35, 0.01, 0.18, color);
    for (const side of [-1, 1]) gridLines.box(x + side * 1.6, 0.018, 1.97, 0.14, 0.01, 1.5, color);
  }
  const grid = gridLines.mesh(paint);
  scene.add(grid);
  const panel = new PlaneGeometry(1, 1);
  // Blend two static pixel skies in one background pass. No per-frame canvas uploads.
  const sunset = sky(false);
  const night = sky(true);
  const skyPaint = new ShaderMaterial({
    uniforms: {
      sunset: { value: sunset },
      night: { value: night },
      blend: { value: 0 },
      fit: { value: 1 },
    },
    vertexShader: `
      varying vec2 skyUV;
      uniform float fit;
      void main() {
        skyUV = vec2(0.5 + (uv.x - 0.5) * fit, uv.y);
        gl_Position = vec4(position.xy * 2.0, 1.0, 1.0);
      }`,
    fragmentShader: `
      varying vec2 skyUV;
      uniform sampler2D sunset, night;
      uniform float blend;
      void main() {
        gl_FragColor = mix(texture2D(sunset, skyUV), texture2D(night, skyUV), blend);
        #include <colorspace_fragment>
      }`,
    depthWrite: false,
  });
  const backdrop = new Mesh(panel, skyPaint);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = 1;
  scene.add(backdrop);
  const duskFog = new Color(0xf4ad89),
    nightFog = new Color(0x745885);
  const duskTint = new Color(0xffffff),
    nightTint = new Color(0xabaed8);
  const fog = new Fog(duskFog, 47, 148);
  scene.fog = fog;
  const copy = driveCopy[locale];
  const sheets: CanvasTexture[] = [];
  const groups: Group[] = [];
  const tokens: Mesh[] = [];
  let lastGate: { station: Mesh; finish: Mesh; beam: Mesh } | undefined;
  const materials = new Set([paint]);
  const font = getComputedStyle(canvas).fontFamily;
  const badges = new Map<string, MeshBasicMaterial>();

  let refresh = 0;
  const boards = createBillboards(font, () => {
    if (refresh || document.hidden) return;
    refresh = requestAnimationFrame(() => {
      refresh = 0;
      if (!document.hidden && width && height) renderer.render(scene, camera);
    });
  });

  function sign(
    parent: Group,
    x: number,
    y: number,
    s: number,
    w: number,
    h: number,
    title: string,
    tag = "",
    badge = false,
    station?: number,
  ) {
    function mount(material: MeshBasicMaterial) {
      const mesh = new Mesh(panel, material);
      mesh.position.set(x, y, -s);
      mesh.scale.set(w, h, 1);
      parent.add(mesh);
      return mesh;
    }
    const cached = badge && badges.get(title);
    if (cached) return mount(cached);
    const image = document.createElement("canvas");
    image.width = badge ? 128 : station !== undefined ? 1024 : 512;
    image.height = Math.round((image.width * h) / w);
    const ctx = image.getContext("2d")!;
    const height = image.height;
    const width = image.width;
    ctx.fillStyle = "#112029";
    if (station !== undefined) {
      drawGantry(ctx, title, station, locale, font);
    } else if (badge) {
      drawToken(ctx, title);
    } else {
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#203c40";
      ctx.fillRect(5, 5, width - 10, height - 10);
      ctx.fillStyle = "#4ff5cc";
      ctx.fillRect(5, 5, width - 10, 6);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (tag) {
        ctx.fillStyle = "#68eed2";
        ctx.font = "bold " + height * 0.24 + "px sans-serif";
        ctx.fillText(tag, width / 2, height * 0.26, width - 24);
      }
      ctx.fillStyle = "#fff9eb";
      const labelSize = height * (tag ? 0.45 : 0.65);
      ctx.font = "bold " + labelSize + "px sans-serif";
      const textScale = Math.min(1, (width - 26) / ctx.measureText(title).width);
      ctx.save();
      ctx.translate(width / 2, height * (tag ? 0.68 : 0.55));
      ctx.scale(textScale, 1);
      ctx.fillText(title, 0, 0);
      ctx.restore();
    }
    const sheet = new CanvasTexture(image);
    sheet.colorSpace = SRGBColorSpace;
    sheets.push(sheet);
    const material = new MeshBasicMaterial({ map: sheet, alphaTest: 0.5 });
    materials.add(material);
    if (badge) badges.set(title, material);
    return mount(material);
  }

  function buildStretch(i: number) {
    if (groups[i]) return;
    const stop = stops[i];
    const group = new Group();
    group.visible = false;
    groups[i] = group;
    scene.add(group);
    const start = i * leg;
    const g = new Geometry();
    track(g, start, leg - 12);
    landmarks(g, stop.id, start);
    const gate = start + gateOffset;
    for (const side of [-1, 1]) {
      g.box(center(gate) + side * (barrier + 0.1), 0, gate + 0.3, 0.38, 4.85, 0.46, ink);
      g.box(center(gate) + side * (barrier + 0.1), 0, gate, 0.67, 1.4, 0.82, teal);
    }
    const station = sign(group, center(gate), 6.28, gate, 16.2, 3.2, stop.title, "", false, i);
    // Clear the final gantry once the camera follows the player through it.
    const beam = i === stops.length - 1 ? new Geometry() : g;
    beam.box(center(gate), 4.58, gate + 0.34, 2 * barrier + 0.54, 0.65, 0.42, ink);
    for (let n = 0; n < 38; n++)
      beam.box(center(gate) + (n - 18.5) * 0.6, 4.62, gate, 0.6, 0.2, 0.3, n % 2 ? teal : ink);
    if (beam !== g) {
      // The centre of the timing stripe is the exact lap distance.
      const width = roadEdge / 14;
      for (let j = -14; j < 14; j++) {
        for (const side of [-1, 1]) {
          const a = gate + side * width;
          const l = center(gate) + j * width;
          g.face(
            [l, 0.026, gate],
            [l, 0.026, a],
            [l + width, 0.026, a],
            [l + width, 0.026, gate],
            (j % 2 === 0) === side > 0 ? ivory : ink,
          );
        }
      }
      const finish = sign(group, center(gate), 6.28, gate, 16.2, 3.2, copy.finish, "", false, i);
      lastGate = { station, finish, beam: beam.mesh(paint) };
      group.add(lastGate.beam);
    }
    // Stagger the ads so a pair never blocks the same sight line on a bend.
    billboardDistances.forEach((at, n) => {
      const skill = n % 2 === 1;
      const side = skill ? 1 : -1;
      const owner = stops[(i + Math.floor(n / 2)) % stops.length];
      const s = start + at;
      const x = center(s) + side * (barrier + 3.7);
      const face = boards.material(
        skill ? owner.skill : owner.employer,
        skill ? copy.skill : copy.experience,
        skill,
      );
      const board = new Mesh(panel, face);
      board.scale.set(7.2, 2.745, 1);
      board.rotation.y = -side * 0.27;
      board.position.set(x, 3.04, -s);
      group.add(board);
      for (const legSide of [-1, 1]) {
        g.box(x + legSide * 2.34, -0.6, s - side * legSide * 0.64, 0.22, 2.28, 0.28, ink);
      }
    });
    if (stop.id === "roles") sign(group, -21, 8.4, start + 107, 10, 2.2, "IEEE HSB");
    if (stop.id === "projects") sign(group, 20, 20, start + 117, 9, 2.7, stop.projectSign);
    for (const { id, distance, offset, star } of course[i]) {
      const x = center(distance) + offset;
      tokens[id] = sign(group, x, 1.45, distance, 1.55, 1.55, star ? "star" : stop.id, "", true);
      // Road markings anchor each floating pickup to its path around a bend.
      for (const side of [-1, 1]) {
        g.face(
          [x, 0.022, distance],
          [x + side * 0.87, 0.022, distance - 1.2],
          [x + side * 0.87, 0.022, distance - 1.76],
          [x, 0.022, distance - 0.56],
          star ? 0xffc551 : mint,
        );
      }
    }
    group.add(g.mesh(paint));
  }

  // Prepare the next stretch during idle time, long before it can enter the view.
  let pending = 0,
    prepared = -1;
  function prepareNext(i: number) {
    if (prepared === i || i >= stops.length) return;
    prepared = i;
    clearTimeout(pending);
    pending = window.setTimeout(() => buildStretch(i), 300);
  }

  const car = new Group();
  const finishes = createFinishes();
  lightVehicles(scene);
  const models = new Map<Vehicle, ReturnType<typeof buildVehicle>>();
  function model(id: Vehicle) {
    let result = models.get(id);
    if (!result) {
      result = buildVehicle(id, finishes.materials);
      models.set(id, result);
    }
    return result;
  }
  const nameplate = sign(car, 0, 0.98, -2.12, 1.44, 0.257, "Y O U S E F");
  let vehicleId: Vehicle = "racer";
  let active = model(vehicleId);
  const boostLights = new Geometry();
  for (const side of [-1, 1]) {
    boostLights.box(side * 0.56, 0.16, -0.67, 0.14, 0.04, 1.32, teal);
    boostLights.box(side * 0.56, 0.21, -0.38, 0.08, 0.05, 0.78, ivory);
  }
  const trails = boostLights.mesh(paint);
  const goldTrail = new MeshBasicMaterial({ color: 0xffc243 });
  materials.add(goldTrail);
  car.add(trails);
  const arrows = new Geometry();
  for (const x of [-0.6, 0.6]) {
    for (const side of [-1, 1]) {
      arrows.face(
        [x + 0.7, 0.04, 0],
        [x - 0.15, 0.04, side * 1.6],
        [x - 0.75, 0.04, side * 1.6],
        [x + 0.1, 0.04, 0],
        0xffc151,
      );
    }
  }
  const guide = arrows.mesh(paint);
  scene.add(guide);
  const shadowMap = contactShadow();
  const shadow = new MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false });
  materials.add(shadow);
  const footprint = new Mesh(panel, shadow);
  footprint.rotation.x = -Math.PI / 2;
  footprint.position.y = 0.032;
  car.add(footprint);
  scene.add(car);
  function vehicle(id: Vehicle) {
    car.remove(active.root);
    vehicleId = id;
    active = model(id);
    car.add(active.root);
    nameplate.visible = id === "racer";
    trails.position.z = active.length;
    footprint.scale.set(id === "tuktuk" ? 2.56 : id === "racer" ? 3.97 : 3.36, active.length * 2.6, 1);
  }
  vehicle(vehicleId);

  // Reuse the garage geometry. Traffic has independent wheels and tail lights.
  const tailLights = new MeshBasicMaterial({ vertexColors: true });
  materials.add(tailLights);
  type TrafficModel = ReturnType<typeof active.copyForTraffic>;
  const pool = new Map<Vehicle, TrafficModel[]>();

  // Reuse the recorded car's geometry. Keep the replay outside traffic and
  // fade it near the player so it never conceals the car or implies contact.
  const ghostPaint = new MeshBasicMaterial({ color: 0x61f3ff, transparent: true, depthWrite: false });
  materials.add(ghostPaint);
  let ghostModel: TrafficModel | undefined;
  let ghostVehicle: Vehicle | undefined;
  function drawGhost(ghost: Ghost | undefined, s: number, offset: number) {
    if (ghostModel) ghostModel.root.visible = false;
    if (!ghost) return;
    const gap = ghost.distance - s;
    const separation = Math.hypot(gap, ghost.offset - offset);
    if (gap < -5 || gap > 92 || separation < 3) return;
    if (!ghostModel || ghostVehicle !== ghost.vehicle) {
      if (ghostModel) scene.remove(ghostModel.root);
      ghostVehicle = ghost.vehicle;
      ghostModel = model(ghostVehicle).copyForTraffic(ghostPaint);
      ghostModel.root.traverse((part) => {
        if (part instanceof Mesh) part.material = ghostPaint;
      });
      scene.add(ghostModel.root);
    }
    const at = ghost.distance;
    ghostPaint.opacity = 0.2 * Math.min(1, (separation - 3) / 3, (92 - gap) / 15);
    ghostModel.root.visible = true;
    ghostModel.root.position.set(center(at) + ghost.offset, 0, -at);
    ghostModel.root.rotation.y = -Math.atan((center(at + 3) - center(at - 3)) / 6);
    ghostModel.roll(at);
  }

  function drawTraffic(rows: RoadRow[], distance: number) {
    for (const fleet of pool.values()) for (const car of fleet) car.root.visible = false;
    for (const row of rows) {
      if (row.gap < -7 || row.gap > 126) continue;
      const at = distance + row.gap;
      const x = center(at);
      const yaw = -Math.atan((center(at + 3) - center(at - 3)) / 6);
      for (const { vehicle, offset, turn = 0 } of row.cars) {
        let fleet = pool.get(vehicle);
        if (!fleet) {
          fleet = [];
          pool.set(vehicle, fleet);
        }
        let rival = fleet.find((item) => !item.root.visible);
        if (!rival) {
          const source = model(vehicle);
          rival = source.copyForTraffic(tailLights);
          const under = footprint.clone();
          under.scale.set(vehicle === "tuktuk" ? 2.56 : 3.36, source.length * 2.6, 1);
          rival.root.add(under);
          scene.add(rival.root);
          fleet.push(rival);
        }
        rival.root.visible = true;
        rival.root.position.set(x + offset, 0, -at);
        rival.root.rotation.y = yaw + turn;
        rival.roll(at);
      }
    }
  }

  // Draw the actual six models into one small atlas using the existing renderer.
  function previews(targets: NodeListOf<HTMLCanvasElement>) {
    const showroom = new Scene();
    lightVehicles(showroom);
    showroom.background = new Color(0x142c35);
    const preview = new OrthographicCamera(-6.6, 6.6, 5.4, -5.4, 0.1, 40);
    preview.position.z = 12;
    vehicles.forEach((id, i) => {
      const sample = model(id).root.clone();
      sample.rotation.y = -0.98;
      const pivot = new Group();
      pivot.rotation.x = 0.31;
      if (id === "microbus" || id === "tuktuk") pivot.scale.setScalar(0.79);
      pivot.position.set(i % 2 ? 3.3 : -3.3, 3.6 - Math.floor(i / 2) * 3.6, 0);
      sample.position.y = id === "microbus" || id === "tuktuk" ? -1.26 : -0.75;
      pivot.add(sample);
      showroom.add(pivot);
    });
    renderer.setSize(660, 540, false);
    renderer.render(showroom, preview);
    targets.forEach((target, i) =>
      target
        .getContext("2d")
        ?.drawImage(
          canvas,
          (i % 2) * 330,
          Math.floor(i / 2) * 180,
          330,
          180,
          0,
          0,
          target.width,
          target.height,
        ),
    );
    resize(true);
  }
  let width = 0,
    height = 0,
    raceBack = 0,
    quality = 1;
  function resize(force = false) {
    if (!force && width === canvas.clientWidth && height === canvas.clientHeight) return false;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    const scale =
      Math.min(devicePixelRatio, aspect < 1 ? 1 : 1.5, Math.sqrt(1900000 / (width * height))) * quality;
    renderer.setSize(Math.round(width * scale), Math.round(height * scale), false);
    camera.aspect = aspect;
    camera.fov = Math.min(85, Math.max(51, 45 + 14 / aspect));
    // Frame the three starting lanes, even on narrow portrait screens.
    raceBack = Math.max(12.6, 1.7 + 6 / (aspect * Math.tan((camera.fov * Math.PI) / 360)));
    camera.updateProjectionMatrix();
    skyPaint.uniforms.fit.value = Math.min(1, aspect / 2);
    return true;
  }
  resize();

  return {
    resize,
    vehicle,
    gold(enabled: boolean) {
      trails.material = enabled ? goldTrail : paint;
    },
    previews,
    reduceQuality() {
      if (quality > 0.7) {
        quality -= 0.15;
        resize(true);
      }
    },
    draw(
      s: number,
      offset: number,
      lean: number,
      braking: boolean,
      picked: Set<number>,
      speed: number,
      boost: number,
      traffic: RoadRow[],
      racing: boolean,
      hint: string,
      nitro: boolean,
      ghost?: Ghost,
    ) {
      if (!width || !height) return;
      const x = center(s),
        slope = (center(s + 5) - center(s - 5)) * 0.1;
      grid.visible = racing && s < 20;
      car.position.set(x + offset, 0, -s);
      car.rotation.y = -Math.atan(slope) - lean * 0.21;
      active.drive(s, lean, speed, braking);
      drawTraffic(traffic, s);
      drawGhost(ghost, s, offset);
      finishes.materials.brake.color.setScalar(braking ? 4.2 : 0.84);
      trails.visible = boost > 0;
      trails.scale.z = Math.min(1, boost * 4) * ((nitro ? 3.4 : 1.35) + 0.23 * Math.sin(s * 1.4));
      guide.visible = !!hint;
      if (hint) {
        const side = hint === "left" ? -1 : 1;
        guide.position.set(center(s + 8) + offset + side * 1.65, 0, -s - 8);
        guide.scale.x = side;
      }
      const tall = vehicleId === "microbus" || vehicleId === "tuktuk";
      const exploreBack = camera.aspect < 0.7 ? 12.9 : 11.2;
      const back = (racing ? raceBack : exploreBack) + speed * 0.044 + (tall ? 0.95 : 0);
      const cameraHeight = (tall ? 6 : 4.95) + (racing ? 1 : 0);
      const follow = camera.aspect < 0.7 ? 1.1 : 0.83;
      camera.position.set(x - back * slope + offset * follow, cameraHeight, -s + back);
      camera.lookAt(
        x + 15 * slope + offset * (camera.aspect < 0.7 ? 0.57 : 0.36),
        tall ? 0.48 : 0.15,
        -s - 15,
      );
      const length = stops.length * leg;
      const blend = Math.max(0, Math.min(1, (s - leg) / (2 * leg), (length - s) / leg));
      skyPaint.uniforms.blend.value = blend;
      fog.color.lerpColors(duskFog, nightFog, blend);
      paint.color.lerpColors(duskTint, nightTint, blend);
      for (let i = 0; i < stops.length; i++) {
        const wrap = i === 0 && s > length - 175 ? length : 0;
        const visible = (i + 1) * leg + wrap > s - 25 && i * leg + wrap < s + 175;
        if (visible) buildStretch(i);
        if (!groups[i]) continue;
        groups[i].visible = visible;
        if (!visible) continue;
        groups[i].position.z = -wrap;
        for (const item of course[i]) {
          const remaining = item.distance + wrap - s;
          const token = tokens[item.id];
          token.visible = remaining > -1 && remaining < 112 && (wrap > 0 ? !racing : !picked.has(item.id));
          if (token.visible) token.position.y = 1.45 + Math.sin(remaining * 0.2) * 0.12;
        }
      }
      if (lastGate) {
        lastGate.station.visible = !racing;
        lastGate.finish.visible = racing && s <= length - leg + gateOffset;
        lastGate.beam.visible = !racing || lastGate.finish.visible;
      }
      prepareNext(Math.floor(s / leg) + 1);
      renderer.render(scene, camera);
    },
    dispose() {
      clearTimeout(pending);
      cancelAnimationFrame(refresh);
      boards.dispose();
      const shapes = new Set([panel as import("three").BufferGeometry]);
      scene.traverse((object) => {
        if (object instanceof Mesh) shapes.add(object.geometry);
      });
      models.forEach(({ root }) =>
        root.traverse((object) => {
          if (object instanceof Mesh) shapes.add(object.geometry);
        }),
      );
      shadowMap.dispose();
      finishes.dispose();
      for (const shape of shapes) shape.dispose();
      for (const material of materials) material.dispose();
      for (const sheet of sheets) sheet.dispose();
      skyPaint.dispose();
      sunset.dispose();
      night.dispose();
      renderer.dispose();
    },
  };
}
