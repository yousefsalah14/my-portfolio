import { BufferGeometry, Color, Float32BufferAttribute, Mesh, type Material } from "three";

type Point = [number, number, number];

// Positive distance runs away from the starting grid, along negative Z.
// Bake directional shading and merge the static faces into one draw per stretch.
export class Geometry {
  private positions: number[] = [];
  private colors: number[] = [];
  private color = new Color();

  face(a: Point, b: Point, c: Point, d: Point | null, color: number, light = 1) {
    const { r, g, b: blue } = this.color.setHex(color).multiplyScalar(light);
    for (const [x, y, s] of d ? [a, b, c, a, c, d] : [a, b, c]) {
      this.positions.push(x, y, -s);
      this.colors.push(r, g, blue);
    }
  }

  // All boxes are located by the center of their base.
  box(x: number, y: number, s: number, w: number, h: number, depth: number, color: number) {
    const l = x - w / 2,
      r = x + w / 2,
      f = s - depth / 2,
      b = s + depth / 2,
      t = y + h;
    this.face([l, y, f], [r, y, f], [r, t, f], [l, t, f], color, 0.86);
    this.face([l, t, f], [r, t, f], [r, t, b], [l, t, b], color, 1.18);
    this.face([l, y, f], [l, y, b], [l, t, b], [l, t, f], color, 0.69);
    this.face([r, y, f], [r, y, b], [r, t, b], [r, t, f], color, 0.48);
    this.face([l, y, b], [r, y, b], [r, t, b], [l, t, b], color, 0.51);
    if (y > 0) this.face([l, y, f], [r, y, f], [r, y, b], [l, y, b], color, 0.32);
  }

  mesh(material: Material) {
    const shape = new BufferGeometry();
    shape.setAttribute("position", new Float32BufferAttribute(this.positions, 3));
    shape.setAttribute("color", new Float32BufferAttribute(this.colors, 3));
    return new Mesh(shape, material);
  }
}

export const ink = 0x15202b,
  teal = 0x25d8b7,
  mint = 0x94f5d4,
  ivory = 0xffeed0,
  gold = 0xffba4f;
export const center = (s: number) => 3.1 * Math.sin((s * Math.PI) / 60) - 1.55 * Math.sin((s * Math.PI) / 30);
