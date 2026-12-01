import { ink } from './ink';

/** The sky of an ink landscape through a day and a night. The sun rises from behind the
 *  mountains, crosses and sets; then the moon does the same, in the next shape of its cycle
 *  each night, while small stars come out and fade again before dawn. The sun or moon is the
 *  figure's one signal, and the only colour in it. */

/** One star: where it is in the sky (0..1 each way), how big, and where in its twinkle. */
export type Star = readonly [x: number, y: number, size: number, phase: number];

/** The moon's outline in shape `f` of its cycle (0 new, 0.5 full, 1 new again): the lit limb is
 *  half a circle, and the edge of its shadow half an ellipse that bulges toward the lit side
 *  for a crescent and away from it once it is past half. */
function moon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, f: number): void {
  const waxing = f < 0.5;
  const crescent = Math.abs(f - 0.5) > 0.25;
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !waxing);
  // From the bottom back to the top: through the lit side for a crescent, the dark side otherwise.
  const throughRight = waxing === crescent;
  ctx.ellipse(
    x,
    y,
    r * Math.abs(Math.cos(f * Math.PI * 2)),
    r,
    0,
    Math.PI / 2,
    throughRight ? -Math.PI / 2 : Math.PI * 1.5,
    throughRight,
  );
  ctx.closePath();
  ctx.stroke();
}

/** Where the sun or moon is at the moment `day` (whole days since the journey began: the first
 *  half of each is daylight, the second night). It climbs from wholly under `line`, crosses
 *  left to right and sinks wholly under it again. The moon's shape steps through seven nights. */
export function skyBody(day: number, w: number, h: number, line: number) {
  const phase = day - Math.floor(day);
  const night = phase >= 0.5;
  const across = (phase % 0.5) * 2;
  const r = (night ? 0.045 : 0.075) * h;
  const x = w * (0.06 + 0.88 * across);
  // A flat-topped arc: it clears the mountains soon after rising and stays up most of its half.
  const y = line + 0.1 * h - Math.sin(across * Math.PI) ** 0.6 * (line * 0.82 + 0.1 * h);
  return { night, across, x, y, r, shape: ((Math.floor(day) % 7) + 1) / 8 };
}

/** Draws the sky above `line` for the moment `day`. `t` runs the stars' twinkle. */
export function heaven(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  line: number,
  day: number,
  t: number,
  stars: readonly Star[],
): void {
  const { night, across, x, y, r, shape } = skyBody(day, w, h, line);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, line);
  ctx.clip();
  // Stars are fullest at midnight and gone by the time the moon is near the mountains.
  const dark = night ? Math.min(1, Math.sin(across * Math.PI) * 1.6) : 0;
  for (const [sx, sy, size, twinkle] of stars) {
    ctx.fillStyle = ink.line(0.75 * dark * (0.55 + 0.45 * Math.sin(t * 1.3 + twinkle)));
    ctx.beginPath();
    ctx.arc(sx * w, sy * line * 0.85, Math.max(0.6, h * 0.0016 * (0.5 + size)), 0, Math.PI * 2);
    ctx.fill();
  }
  // The whole disc hides the stars behind it, the dark part of the moon too.
  ctx.fillStyle = ink.ground();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ink.signal(0.9);
  if (night) {
    moon(ctx, x, y, r, shape);
  } else {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
