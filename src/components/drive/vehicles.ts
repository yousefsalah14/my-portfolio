import { Group, Mesh } from "three";
import { Body, type createFinishes } from "./vehicle-parts";
import type { Vehicle } from "./route";

const carbon = 0x121924,
  trim = 0x303641,
  chrome = 0xc9d4de,
  windowTint = 0x071526,
  red = 0xff2939,
  gold = 0xffb31c,
  teal = 0x00c1ac,
  white = 0xf5f3e7;
const sides = [-1, 1];
type Finishes = ReturnType<typeof createFinishes>["materials"];

function plate(b: Body, z: number) {
  b.box(0, 0.49, z, 0.57, 0.21, 0.036, carbon, 0.015);
  b.box(0, 0.49, z + 0.021, 0.51, 0.16, 0.012, white);
  b.box(0, 0.552, z + 0.03, 0.51, 0.04, 0.01, 0x2189cf);
  for (let j = -2; j <= 2; j++) b.box(j * 0.08, 0.47, z + 0.03, 0.034, 0.067, 0.01, carbon);
}

function wheel(materials: Finishes, side: number, r: number, width: number, open: boolean) {
  const b = new Body();
  b.tire(r, width);
  const edge = side * (width / 2 + 0.005);
  const rim = r * (open ? 0.54 : 0.69);
  const disc = (depth: number, radius: number, color: number) =>
    b.rod([edge + side * (depth - 0.014), 0, 0], [edge + side * depth, 0, 0], radius, color);
  disc(0, rim, open ? gold : chrome);
  disc(0.006, rim * 0.9, carbon);
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const x = edge + side * 0.012;
    b.rod(
      [x, 0, 0],
      [x, Math.cos(angle) * rim * 0.88, Math.sin(angle) * rim * 0.88],
      r * 0.055,
      open ? trim : chrome,
    );
  }
  disc(0.028, r * 0.18, open ? gold : trim);
  return b.build(materials);
}

function racer(b: Body) {
  // Open-wheel chassis, raised air intake, helmet and halo.
  b.box(0, 0.17, 0.16, 1.75, 0.14, 3.66, carbon, 0.07);
  b.shell(
    [
      [-2.42, 0.13, 0.36, 0.24],
      [-2.18, 0.21, 0.44, 0.2],
      [-1.4, 0.33, 0.65, 0.24],
      [-0.7, 0.46, 0.8, 0.18],
      [0.22, 0.48, 0.76, 0.15],
      [1.25, 0.33, 0.65, 0.21],
      [1.95, 0.21, 0.55, 0.21],
    ],
    teal,
  );
  b.shell(
    [
      [0.1, 0.22, 1.08, 0.57],
      [0.36, 0.3, 1.34, 0.54],
      [0.53, 0.29, 1.35, 0.5],
      [1.09, 0.23, 0.95, 0.46],
      [1.87, 0.16, 0.69, 0.42],
    ],
    teal,
    0.8,
  );
  b.oval(0, 0.78, -0.25, 0.81, 0.21, 1.15, carbon, "satin");
  b.oval(0, 0.97, -0.26, 0.56, 0.56, 0.59, 0xf5881b);
  b.oval(0, 1.01, -0.33, 0.59, 0.24, 0.54, windowTint, "glass");
  b.rod([0, 0.65, -0.81], [0, 1.11, -0.67], 0.036, carbon);
  b.box(0, 0.17, -2.16, 2.66, 0.11, 0.58, carbon, 0.05);
  b.box(0, 0.29, -2.02, 2.57, 0.09, 0.25, teal, 0.04, "paint");
  b.box(0, 0.98, 1.88, 1.98, 0.36, 0.46, teal, 0.065, "paint");
  b.box(0, 1.19, 1.87, 2.08, 0.055, 0.54, carbon, 0.024);
  b.box(0, 0.77, 1.92, 2.03, 0.08, 0.44, carbon, 0.035);
  b.box(0, 0.41, 2.02, 0.23, 0.24, 0.04, red, 0.018, "brake");
  for (const s of sides) {
    const x = s * 0.67;
    b.oval(x, 0.48, 0.18, 0.77, 0.54, 2.09, teal);
    b.oval(x, 0.68, 0.02, 0.5, 0.15, 1.46, white);
    b.rod([0, 1.11, -0.67], [s * 0.41, 1.11, -0.41], 0.041, carbon);
    b.rod([s * 0.41, 1.11, -0.41], [s * 0.38, 0.83, 0.2], 0.045, carbon);
    b.rod([s * 0.46, 0.7, -0.68], [s * 0.72, 0.87, -0.7], 0.026, carbon);
    b.oval(s * 0.75, 0.88, -0.7, 0.28, 0.13, 0.18, teal);
    b.box(s * 1.26, 0.32, -2.14, 0.08, 0.32, 0.58, teal, 0.04, "paint");
    b.box(s, 0.97, 1.9, 0.095, 0.59, 0.66, carbon, 0.04);
    b.box(s * 0.37, 0.54, 1.76, 0.078, 0.63, 0.38, carbon, 0.04);
    for (const z of [-1.43, 1.44]) {
      for (const t of sides) b.rod([s * 0.23, 0.32, z + t * 0.49], [s * 1.21, 0.42, z], 0.057, carbon);
      b.rod([s * 0.29, 0.62, z], [s * 1.21, 0.46, z], 0.044, chrome);
    }
    for (let i = 0; i < 3; i++) b.box(s * (0.21 + i * 0.19), 0.19, 1.93, 0.037, 0.26, 0.41, trim);
  }
}

function coupe(b: Body, wedge: boolean) {
  const color = wedge ? 0xa2eb16 : 0xe62922;
  // The red coupe has pronounced rear haunches. The green wedge has a low bonnet and a broad tail.
  b.shell(
    wedge
      ? [
          [-2.48, 0.78, 0.48, 0.24],
          [-2.33, 1.07, 0.61, 0.17],
          [-1.49, 1.19, 0.93, 0.18],
          [-0.54, 1.12, 0.88, 0.18],
          [0.35, 1.1, 0.91, 0.19],
          [1.44, 1.23, 1.08, 0.18],
          [2.13, 1.16, 1.02, 0.2],
          [2.28, 1.04, 0.95, 0.29],
        ]
      : [
          [-2.41, 0.66, 0.51, 0.34],
          [-2.28, 0.96, 0.72, 0.23],
          [-1.9, 1.07, 0.84, 0.21],
          [-1.43, 1.13, 0.95, 0.2],
          [-0.48, 1.05, 0.89, 0.2],
          [0.35, 1.06, 0.9, 0.19],
          [1.34, 1.21, 1.08, 0.2],
          [1.79, 1.18, 1.04, 0.19],
          [2.13, 1.08, 0.96, 0.22],
          [2.27, 0.94, 0.84, 0.32],
        ],
    color,
    wedge ? 0.36 : 0.62,
  );
  const roof = wedge ? 1.39 : 1.56;
  b.shell(
    [
      [-1.51, 0.88, 0.86, 0.76],
      [-1.18, 0.98, 1.01, 0.72],
      [-0.51, 0.97, roof - 0.06, 0.74],
      [-0.28, 0.93, roof, 0.75],
      [0.25, 0.93, roof, 0.73],
      [0.65, 0.94, roof - 0.09, 0.76],
      [1.48, 0.96, 1.03, 0.78],
      [1.76, 0.82, 0.96, 0.79],
    ],
    windowTint,
    0.47,
    "glass",
    0.19,
  );
  b.shell(
    [
      [-0.56, 0.62, roof - 0.03, roof - 0.09],
      [-0.28, 0.77, roof + 0.035, roof - 0.06],
      [0.32, 0.76, roof + 0.028, roof - 0.07],
      [0.57, 0.68, roof - 0.04, roof - 0.1],
    ],
    color,
    0.7,
  );
  b.box(0, 0.285, 2.19, 1.98, 0.245, 0.25, carbon, 0.095);
  b.box(0, 0.48, 2.24, 1.42, 0.25, 0.12, trim, 0.055);
  plate(b, 2.33);
  for (let i = -2; i <= 2; i++) b.box(i * 0.19, 0.23, 2.27, 0.032, 0.2, 0.23, trim);
  for (const s of sides) {
    b.rod([s * 0.89, 0.87, -1.36], [s * 0.71, roof - 0.06, -0.45], 0.055, color, "paint");
    b.rod([s * 0.72, roof - 0.06, 0.42], [s * 0.94, 0.95, 1.61], wedge ? 0.099 : 0.085, color, "paint");
    b.rod([s * 0.81, 1.08, -0.86], [s * 1.16, 1.05, -0.71], 0.038, carbon);
    b.oval(s * 1.19, 1.09, -0.74, 0.33, 0.15, 0.22, color);
    b.oval(s * 1.19, 1.094, -0.675, 0.28, 0.114, 0.132, windowTint, "glass");
    b.box(s * 1.04, 0.225, 0, 0.15, 0.15, 2.13, carbon, 0.043);
    b.oval(s * 0.79, 0.73, -1.97, 0.48, wedge ? 0.105 : 0.29, 0.52, white, "glass");
    const x = s * 0.78;
    b.rod([x, 0.34, 2.16], [x, 0.34, 2.35], 0.106, chrome);
    b.rod([x, 0.34, 2.34], [x, 0.34, 2.36], 0.078, carbon);
    if (wedge) {
      b.oval(s * 1.08, 0.67, 0.7, 0.18, 0.48, 0.64, carbon, "satin");
      b.box(s * 0.65, 0.995, 1.99, 0.083, 0.54, 0.175, carbon, 0.025);
      for (let j = 0; j < 3; j++) {
        const x = s * (0.48 + j * 0.22);
        b.rod([x, 0.78, 2.326], [x + s * 0.117, 0.86, 2.326], 0.029, red, "brake");
        b.rod([x, 0.78, 2.326], [x + s * 0.117, 0.7, 2.326], 0.029, red, "brake");
        b.rod([x, 0.78, 2.326], [x - s * 0.1, 0.78, 2.326], 0.026, red, "brake");
      }
    } else {
      b.oval(s * 0.805, 0.77, 2.246, 0.437, 0.162, 0.137, 0xa1080d, "satin");
      b.oval(s * 0.8, 0.794, 2.282, 0.403, 0.067, 0.117, red, "brake");
      b.rod([s * 0.8, 0.8, 2.31], [s * 1.086, 0.81, 2.083], 0.04, red, "brake");
    }
  }
  if (wedge) {
    b.box(0, 0.777, 2.25, 2.155, 0.297, 0.112, carbon, 0.055);
    b.box(0, 1.304, 2.03, 2.55, 0.083, 0.36, carbon, 0.038);
    for (let j = 0; j < 5; j++) b.box(0, 1.09 + j * 0.077, 1.47 - j * 0.15, 1.33, 0.047, 0.133, carbon, 0.02);
  } else {
    b.box(0, 0.771, 2.276, 1.76, 0.109, 0.056, carbon, 0.027);
    b.box(0, 0.8, 2.309, 1.68, 0.038, 0.029, red, 0.012, "brake");
    for (let j = -7; j <= 7; j++) b.box(j * 0.083, 1.042, 1.842, 0.045, 0.051, 0.4, trim, 0.017);
    b.box(0, 0.994, 2.079, 1.56, 0.068, 0.125, color, 0.03, "paint");
  }
}

function cityRide(b: Body, id: "taxi" | "microbus" | "tuktuk") {
  const tuk = id === "tuktuk",
    bus = id === "microbus";
  const color = tuk ? 0x23212c : white,
    accent = tuk ? gold : bus ? 0x0977af : carbon;
  const end = tuk ? 1.45 : bus ? 2.48 : 2.22,
    w = tuk ? 0.85 : 1.08;
  const top = tuk ? 2.19 : bus ? 2.46 : 1.68;
  b.shell(
    [
      [-end, tuk ? 0.32 : w - 0.15, 0.88, tuk ? 0.79 : 0.35],
      [-end + 0.38, tuk ? 0.48 : w, 1, 0.26],
      [-0.38, w, 1.06, 0.23],
      [end - 0.2, w, 1.09, 0.24],
      [end, w - 0.08, 1.025, 0.29],
    ],
    color,
    0.38,
  );
  b.box(0, 0.28, end, w * 1.94, 0.17, 0.18, trim, 0.073);
  plate(b, end + 0.04);
  const rear = tuk ? 1.4 : bus ? 2.42 : 1.44;
  const front = tuk ? -1.24 : bus ? -2.39 : -1.58;
  b.shell(
    [
      [front, tuk ? 0.46 : w - 0.14, 1.04, 0.87],
      [front + (bus ? 0.38 : 0.71), w - 0.06, top - 0.07, 0.86],
      [rear - (bus || tuk ? 0.14 : 0.69), w - 0.045, top, 0.87],
      [rear, w - 0.08, tuk || bus ? top - 0.09 : 1.07, 0.91],
    ],
    tuk ? carbon : windowTint,
    0.34,
    tuk ? "satin" : "glass",
    0.09,
  );
  b.box(
    0,
    top,
    (front + rear) / 2,
    w * 1.8,
    0.155,
    rear - front - (bus ? 0.29 : tuk ? 0.52 : 1.16),
    tuk ? gold : color,
    0.077,
    "paint",
  );
  if (tuk) {
    b.box(0, 1.595, 1.42, 1.21, 0.56, 0.079, gold, 0.039);
    b.box(0, 1.595, 1.46, 1.13, 0.48, 0.063, windowTint, 0.031, "glass");
    for (let i = -1; i <= 1; i++) b.box(0, 0.687 + i * 0.07, 1.463, 0.81, 0.036, 0.035, trim);
    b.oval(0, 0.81, -1.33, 0.69, 0.47, 0.39, gold);
    b.oval(0, 0.85, -1.52, 0.28, 0.26, 0.11, white);
  } else if (bus) {
    b.box(0, 1.68, rear, 1.97, 1.49, 0.104, color, 0.052, "paint");
    b.box(0, 1.814, rear + 0.065, 1.75, 0.91, 0.058, windowTint, 0.028, "glass");
    b.box(0, 1.814, rear + 0.101, 0.045, 0.94, 0.04, trim);
    for (let i = -2; i <= 2; i++) b.box(0, top + 0.14, i * 0.93, 1.96, 0.09, 0.075, chrome, 0.037);
    b.box(-0.42, top + 0.34, 0.24, 0.76, 0.34, 1.39, 0xbb552a, 0.131);
    b.box(0.42, top + 0.33, 0.31, 0.73, 0.31, 1.25, teal, 0.124);
    for (const side of sides) b.box(0, top + 0.51, 0.24 + side * 0.39, 1.56, 0.034, 0.072, trim);
  } else {
    b.box(0, top + 0.21, 0, 0.84, 0.275, 0.36, gold, 0.074, "paint");
    b.box(0, top + 0.225, 0.18, 0.65, 0.146, 0.01, trim);
    for (let i = 0; i < 14; i++)
      b.box((i - 6.5) * 0.113, 0.796 + (i % 2) * 0.107, end + 0.009, 0.113, 0.108, 0.026, carbon);
  }
  if (tuk || bus) b.box(0, 0.92, end + 0.01, w * 1.54, 0.108, 0.044, accent, 0.02);
  for (const s of sides) {
    const x = s * (w - 0.162);
    b.box(x, 0.7, end, 0.198, 0.5, 0.117, trim, 0.051);
    b.box(x, 0.63, end + 0.054, 0.16, 0.291, 0.084, red, 0.04, "brake");
    b.box(x, 0.85, end + 0.054, 0.16, 0.108, 0.084, gold, 0.038);
    b.box(s * w, 0.832, 0.105, 0.046, 0.145, 2 * end - (tuk ? 1.92 : 0.55), accent, 0.021);
    b.oval(s * w, 1.2, front + 0.16, 0.27, 0.28, 0.17, trim);
    if (!tuk) b.oval(s * 0.68, 0.77, -end + 0.011, 0.41, 0.19, 0.088, white);
    if (bus) b.box(s * 0.87, top + 0.2, 0, 0.079, 0.1, 4.12, trim, 0.034);
    if (!bus && !tuk) {
      b.rod([s * 0.92, 1, front], [s * 0.844, top, front + 0.72], 0.056, color, "paint");
      b.rod([s * 0.92, 1, rear], [s * 0.844, top, rear - 0.68], 0.089, color, "paint");
    }
    const pillars = bus ? 4 : 2;
    for (let j = 0; j <= pillars; j++) {
      const z = (bus ? -0.1 : 0) + (j / pillars - 0.5) * (bus ? 4.15 : tuk ? 1.34 : 1.46);
      b.rod([s * (w - 0.064), 1, z], [s * (w - 0.147), top, z], 0.056, tuk ? gold : color);
    }
  }
}

export function buildVehicle(id: Vehicle, materials: Finishes) {
  const b = new Body();
  const open = id === "racer",
    tuk = id === "tuktuk",
    bus = id === "microbus";
  if (open) racer(b);
  else if (id === "porsche" || id === "lamborghini") coupe(b, id === "lamborghini");
  else cityRide(b, id);
  const body = b.build(materials);
  const root = new Group();
  root.add(body);
  const wheels: { hub: Group; rim: Group; front: boolean; radius: number }[] = [];
  for (const front of [false, true]) {
    const radius = tuk ? 0.353 : open ? (front ? 0.425 : 0.512) : bus ? 0.463 : 0.44;
    const width = open ? (front ? 0.47 : 0.615) : tuk ? 0.24 : 0.34;
    const axle = bus ? 1.61 : tuk ? 1.02 : 1.435;
    const tread = open ? 1.164 : tuk ? 0.783 : bus || id === "taxi" ? 0.961 : front ? 1.018 : 1.067;
    for (const side of tuk && front ? [0] : sides) {
      const hub = new Group();
      const rim = wheel(materials, side || 1, radius, width, open);
      hub.position.set(side * tread, radius, front ? -axle : axle);
      hub.add(rim);
      root.add(hub);
      wheels.push({ hub, rim, front, radius });
    }
  }
  const length = open ? 2.15 : tuk ? 1.51 : bus ? 2.56 : id === "taxi" ? 2.3 : 2.37;
  return {
    root,
    length,
    copyForTraffic(lights: Finishes["brake"]) {
      const copy = new Group();
      const shell = body.clone();
      shell.rotation.set(0, 0, 0);
      shell.traverse((part) => {
        if (part instanceof Mesh && part.material === materials.brake) part.material = lights;
      });
      copy.add(shell);
      const rims = wheels.map(({ hub, rim, radius }) => {
        const wheel = rim.clone();
        wheel.position.copy(hub.position);
        copy.add(wheel);
        return { wheel, radius };
      });
      return {
        root: copy,
        roll(distance: number) {
          for (const { wheel, radius } of rims) wheel.rotation.x = -distance / radius;
        },
      };
    },
    drive(distance: number, steer: number, speed: number, braking: boolean) {
      const load = Math.min(1, speed / 15);
      body.rotation.z = steer * load * (tuk || bus ? 0.045 : 0.018);
      body.rotation.x = braking ? -load * 0.023 : 0;
      for (const tire of wheels) {
        tire.hub.rotation.y = tire.front ? -steer * 0.39 : 0;
        tire.rim.rotation.x = -distance / tire.radius;
      }
    },
  };
}
