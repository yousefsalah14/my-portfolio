// The greeting sheet has two rows of walking poses and one row of standing poses.
export const columns = 4;
export const standing = 8;
export const liftingHand = 9;
export const handIn = 10;
export const handOut = 11;

export function characterFrame(frame: number, compact = false) {
  const x = -(frame % columns) * 100 / columns;
  const y = compact ? 0 : -Math.floor(frame / columns) * 100 / 3;
  return { transform: `translate(${x}%, ${y}%)`, easing: "steps(1, end)" };
}
