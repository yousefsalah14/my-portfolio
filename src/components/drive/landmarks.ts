import { Geometry, center, gold, ink, ivory, mint, teal } from "./geometry";
import { barrier, leg } from "./route";

const stone = 0xe1a761,
  sand = 0xf6ca83,
  blue = 0x234577;

function pyramid(g: Geometry, x: number, s: number, size: number) {
  const h = size * 1.38;
  g.face([x - size, 0, s], [x, h, s], [x, 0, s - size], null, sand);
  g.face([x + size, 0, s], [x, h, s], [x, 0, s - size], null, 0xc4794b);
  g.face([x - size, 0, s], [x, h, s], [x, 0, s + size], null, stone);
  g.face([x + size, 0, s], [x, h, s], [x, 0, s + size], null, 0x985546);
  for (let i = 1; i < 12; i++) {
    const w = size * (1 - i / 12),
      y = (h * i) / 12;
    g.face([x - w, y, s], [x, y, s - w - 0.05], [x, y + 0.13, s - w], [x - w, y + 0.13, s], 0xe8ab67);
    g.face([x + w, y, s], [x, y, s - w - 0.05], [x, y + 0.13, s - w], [x + w, y + 0.13, s], 0xab6442);
  }
}

function pharaoh(g: Geometry, x: number, y: number, s: number, scale: number) {
  function box(dx: number, dy: number, ds: number, w: number, h: number, d: number, c: number) {
    g.box(x + scale * dx, y + scale * dy, s + scale * ds, w * scale, h * scale, d * scale, c);
  }
  box(0, 0, 0, 2.5, 3.3, 2.35, stone);
  box(0, 3, 0, 3.85, 0.9, 2.45, blue);
  box(0, 3.9, 0, 2.9, 0.42, 2.12, gold);
  box(0, 3, -1.31, 3.85, 0.2, 0.24, gold);
  box(0, 3, -1.59, 0.4, 1, 0.32, gold);
  box(0, 1.07, -1.28, 0.39, 0.83, 0.5, sand);
  box(0, 0.56, -1.24, 0.81, 0.16, 0.15, 0x9e5440);
  box(0, -0.65, -1, 0.51, 0.91, 0.59, blue);
  for (const side of [-1, 1]) {
    box(0.61 * side, 2.23, -1.2, 0.85, 0.13, 0.16, ink);
    box(0.61 * side, 1.84, -1.2, 0.76, 0.18, 0.16, ink);
    box(0.61 * side, 1.86, -1.31, 0.23, 0.1, 0.12, ivory);
    for (let i = 0; i < 12; i++)
      box(
        (1.7 + Math.max(0, 6 - i) * 0.078) * side,
        i * 0.31 - 0.64,
        0,
        1.13,
        0.315,
        2.64,
        i % 2 ? blue : gold,
      );
  }
}

function tower(g: Geometry, x: number, s: number) {
  for (let i = 0; i < 22; i++) {
    const width = 2.3 + 0.14 * Math.abs(i - 12);
    g.box(x, i * 1.34, s, width, 1.35, width, i % 2 ? stone : sand);
    for (const side of [-1, 1])
      g.box(x + side * width * 0.26, i * 1.34 + 0.26, s - width * 0.5, 0.49, 0.91, 0.12, 0x624952);
  }
  [5, 7, 7, 5, 3].forEach((w, i) =>
    g.box(x, 29.48 + i * 1.15, s, w, 1.16, w, [ink, ivory, 0x30515e, gold, ink][i]),
  );
  g.box(x, 35, s, 0.36, 6, 0.36, ink);
  g.box(x, 41, s, 0.52, 0.53, 0.52, 0xff6c48);
}

function palm(g: Geometry, x: number, s: number, h: number) {
  g.box(x, 0, s, 0.42, h, 0.42, 0x805545);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const dx = Math.cos(a),
      dz = Math.sin(a);
    g.face(
      [x, h, s],
      [x + dx * 1.7 - dz * 0.65, h + 0.73, s + dz * 1.7 + dx * 0.65],
      [x + dx * 3.3, h - 0.52, s + dz * 3.3],
      [x + dx * 1.7 + dz * 0.65, h + 0.73, s + dz * 1.7 - dx * 0.65],
      i % 2 ? 0x227967 : 0x354f4b,
    );
  }
}

function building(g: Geometry, x: number, s: number, h: number, color: number) {
  g.box(x, 0, s, 7, h, 8, color);
  g.box(x, h, s, 7.5, 0.55, 8.5, ivory);
  for (let j = 2; j < h - 1; j += 2.6)
    for (let k = -2; k <= 2; k += 2) {
      g.box(x + k, j, s - 4, 1.2, 1.54, 0.1, (Math.round(j) + k) % 3 ? 0xffcc84 : 0x486375);
    }
}

export function landmarks(g: Geometry, id: string, start: number) {
  // Spread the original landmarks across the extended course.
  const at = (s: number) => start + s * (leg / 240);
  const box = g.box.bind(g);
  const river = id === "skills" || id === "services" || id === "contact";
  box(
    0,
    -1.6,
    start + leg / 2 - (start === 0 ? 8 : 0) + (id === "contact" ? 50 : 0),
    320,
    river ? 0.52 : 1.44,
    leg + (start === 0 ? 16 : 0) + (id === "contact" ? 100 : 0),
    river ? 0x257e94 : 0xd39767,
  );
  for (let i = 0; i < 18; i++) {
    const side = i % 2 ? 1 : -1,
      d = at(i * 13);
    const x = center(d) + side * (16 + ((i * 11) % 9));
    if (river) {
      g.face([x, -1, d], [x + side * 13, -1, d], [x + side * 13, -1, d + 0.5], [x, -1, d + 0.5], 0x8ed3c5);
      if (i % 3 === 0) {
        box(x, -1, d, 6, 0.83, 2, ink);
        box(x, -0.17, d, 0.15, 7, 0.15, stone);
        g.face([x, -0.1, d], [x, 6.9, d], [x + 3.6, 0.1, d], null, ivory);
        g.face([x - 0.18, -0.1, d], [x - 0.18, 5, d], [x - 2.3, 0.05, d], null, sand);
      }
    } else if (id !== "about" || i % 3 === 0) palm(g, x, d, 4 + ((i * 3) % 5));
    if (id !== "about" && id !== "roles")
      building(g, side * (40 + (i % 3) * 8), d, 8 + ((i * 7) % 16), i % 2 ? 0xb56d56 : 0x424e67);
  }
  if (id === "about") {
    pyramid(g, -40, start+85, 21);
    pyramid(g, -52, start+106, 14);
    pyramid(g, 41, start+105, 25);
    // A reclining sphinx and two striped royal headdresses frame the first straight.
    box(22, 0, start+59, 9, 3.8, 16, stone);
    for (const dx of [-2.6, 2.6]) box(22 + dx, 0, start+49, 2.6, 2, 8, sand);
    pharaoh(g, 22, 4, start+54, 1.65);
    pyramid(g, -42, at(147), 27);
    pyramid(g, 45, at(172), 28);
    for (const side of [-1, 1]) {
      const x = center(at(142)) + 17 * side;
      box(x, 0, at(142), 6, 4, 6, stone);
      pharaoh(g, x, 4, at(142), 1.3);
      const d = at(193),
        base = center(d) + side * 16;
      box(base, 0, d, 4, 1.5, 4, stone);
      for (let n = 0; n < 10; n++)
        box(base, 1.5 + n * 1.7, d, 2.8 - n * 0.15, 1.7, 2.8 - n * 0.15, n % 2 ? stone : sand);
      box(base, 18.5, d, 1.4, 1.4, 1.4, gold);
    }
  } else if (id === "roles") {
    for (const side of [-1, 1]) {
      const x = side * 21,
        d = at(61);
      box(x, 0, d, 13, 10, 13, 0xa06554);
      for (let i = -2; i <= 2; i++) box(x + i * 2.6, 0, d - 7, 1.28, 11, 2, ivory);
      box(x, 10, d, 15, 1, 16, stone);
      box(x, 11, d, 13, 0.75, 15, ivory);
      box(x, 11.75, d, 1.1, 3, 2, gold);
      box(x, 14, d, 3.5, 1.5, 3, gold);
      box(x, 15.5, d, 5, 2, 4, gold);
    }
    for (let i = 0; i < 10; i++)
      building(g, (i % 2 ? 1 : -1) * 21, at(80 + i * 16), 10 + ((i * 2) % 11), 0xb36954);
  } else if (id === "services") {
    for (let i = 0; i < 7; i++) {
      const d = at(20 + i * 29);
      for (const side of [-1, 1]) {
        const x = center(d) + side * (barrier + 1.9);
        box(x, -1, d, 1.05, 16, 1.4, ivory);
        box(x, 15, d, 1.25, 1.5, 1.5, teal);
        for (const drift of [-1, 1]) {
          const b = d + 29 * drift,
            anchor = center(b) + side * (barrier + 1.9);
          g.face([x, 14, d], [x, 14.5, d], [anchor, 1.5, b], [anchor, 1, b], ivory);
        }
      }
      box(center(d), 11, d, 2 * (barrier + 1.9), 0.85, 1.45, teal);
    }
    tower(g, -26, at(169));
  } else if (id === "projects") {
    for (let i = 0; i < 15; i++)
      building(
        g,
        (i % 2 ? 1 : -1) * (22 + (i % 3) * 4),
        at(5 + i * 14),
        10 + ((7 * i) % 15),
        i % 2 ? 0x2e5663 : 0xb87058,
      );
    building(g, 20, at(61), 23, 0x255063);
    const d = at(176);
    box(-3, 23, d, 17, 1.8, 2.6, ivory);
    box(-3, 23.5, d - 1.33, 16, 0.36, 0.1, teal);
    box(-10, 24, d, 2.6, 3, 2, teal);
    box(-3, 23.2, d, 3.8, 0.5, 16, ivory);
  } else if (id === "skills") {
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => {
      const d = at(22 + i * 27),
        x = center(d) + (i % 2 ? 1 : -1) * 24;
      box(x, -1, d, 16, 1.4, 12, ink);
      for (let j = 0; j < 3; j++)
        for (let k = 0; k <= j; k++) {
          box(
            x + (j - 1) * 4.7,
            0.4 + k * 2.5,
            d,
            4.55,
            2.42,
            7,
            [0x299de0, 0xe58746, teal][(k + i + j) % 3],
          );
        }
      box(x, 0, d + 4, 1.3, 18, 1.3, ink);
      box(x, 16, d + 4, 19, 1.2, 1.45, gold);
      box(x - 6, 10, d + 4, 0.18, 6, 0.18, ink);
      box(x - 6, 8, d + 4, 4.4, 2, 6, teal);
    });
  } else if (id === "testimonials") {
    for (let i = 0; i < 18; i++) {
      const d = at(i * 13 + 8);
      for (const side of [-1, 1]) {
        const x = center(d) + side * 18;
        box(x, 0, d, 6, 9, 10, 0xb25f42);
        box(x, 9, d, 6.5, 0.6, 11, sand);
        box(x, 4, d, 7, 0.5, 10, i % 2 ? teal : 0xba343d);
        box(x - side * 3.7, 3, d, 0.9, 1.8, 0.9, gold);
        box(x - side * 3.7, 4.8, d, 1.3, 0.35, 1.3, ink);
      }
    }
  } else {
    tower(g, 24, at(214));
    tower(g, -26, at(88));
    for (let i = 0; i < 7; i++) building(g, -21 - (i % 3) * 7, at(50 + i * 12), 8 + i * 2, 0x795973);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 38; i++) {
        const s = start + leg + (j - 1) * 0.6,
          x = center(s) - 11.1 + i * 0.6;
        box(x, 0.016, s, 0.6, 0.01, 0.6, (i + j) % 2 ? ink : ivory);
      }
  }
}
