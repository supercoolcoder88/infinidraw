// Arrows run from (x, y) to (x + w, y + h), so w and h can be negative.
export type Shape = {
  id: string;
  type: 'rect' | 'arrow' | 'text';
  x: number;
  y: number;
  w: number;
  h: number;
  dotted: boolean;
  elbow?: boolean;
  text: string;
  color?: string;
  children?: Shape[];
  // Arrow ends bound to shapes on the same level.
  from?: string;
  to?: string;
  // The rectangle side an end was dropped on, else it faces the other end.
  fromSide?: Side;
  toSide?: Side;
};
export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Point = { x: number; y: number };
export type View = Point & { zoom: number };
export type Box = Point & { w: number; h: number };

export type Colors = { ink: string; accent: string; surface: string };
const LIGHT = { ink: '#1c1c1a', accent: '', surface: '#fff' };

export const FONT = 16;
export const LINE = FONT * 1.25;
const PAD = 24;
const GAP = 4;

export const bounds = (s: Box) => ({
  x: Math.min(s.x, s.x + s.w),
  y: Math.min(s.y, s.y + s.h),
  w: Math.abs(s.w),
  h: Math.abs(s.h),
});

export const extent = (shapes: Shape[], pad = PAD) => {
  const boxes = shapes.length
    ? shapes.map(bounds)
    : [{ x: 0, y: 0, w: 0, h: 0 }];
  const x = Math.min(...boxes.map((b) => b.x)) - pad;
  const y = Math.min(...boxes.map((b) => b.y)) - pad;
  return {
    x,
    y,
    w: Math.max(...boxes.map((b) => b.x + b.w)) + pad - x,
    h: Math.max(...boxes.map((b) => b.y + b.h)) + pad - y,
  };
};

// Shapes and their arrays are never mutated, so lookups and frames are cached per object.
const targets = new WeakMap<Shape[], Map<string | undefined, Shape>>();
const target = (shapes: Shape[], id?: string) => {
  if (!targets.has(shapes))
    targets.set(
      shapes,
      new Map(shapes.filter((s) => s.type !== 'arrow').map((s) => [s.id, s])),
    );
  return targets.get(shapes)!.get(id);
};
const frames = new WeakMap<Shape, { k: number; x: number; y: number }>();

// A rectangle's inner canvas sits on its face, below its label: parent = frame + inner * k.
export const frame = (s: Shape) => {
  if (frames.has(s)) return frames.get(s)!;
  const b = bounds(s);
  const top = s.text ? s.text.split('\n').length * LINE + 8 : 0;
  const h = Math.max(b.h - top, 1);
  const c = extent(s.children ?? []);
  const k = Math.min((b.w || 1) / Math.max(c.w, 2000), h / c.h);
  const f = {
    k,
    x: b.x + b.w / 2 - (c.x + c.w / 2) * k,
    y: b.y + top + h / 2 - (c.y + c.h / 2) * k,
  };
  frames.set(s, f);
  return f;
};

// A bound arrow end sits just outside the middle of its shape's side that faces the other end.
export const connect = (shapes: Shape[]) => {
  const centre = (s?: Shape) => {
    const b = s && bounds(s);
    return b && { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  };
  const edge = (s: Shape, p: Point, sideways?: boolean, side?: Side) => {
    const b = bounds(s);
    const c = centre(s)!;
    const dx = side ? +(side === 'right') - +(side === 'left') : p.x - c.x;
    const dy = side ? +(side === 'bottom') - +(side === 'top') : p.y - c.y;
    return (side ? dx : (sideways ?? Math.abs(dx) * b.h > Math.abs(dy) * b.w))
      ? { x: c.x + Math.sign(dx) * (b.w / 2 + GAP), y: c.y }
      : { x: c.x, y: c.y + (dy < 0 ? -1 : 1) * (b.h / 2 + GAP) };
  };
  return shapes.map((s) => {
    if (s.type !== 'arrow' || !(s.from || s.to)) return s;
    const a = target(shapes, s.from);
    const b = target(shapes, s.to);
    const start = centre(a) ?? { x: s.x, y: s.y };
    const end = centre(b) ?? { x: s.x + s.w, y: s.y + s.h };
    const ends = (sideways?: boolean, toSideways = sideways) => [
      a ? edge(a, end, sideways, s.fromSide) : start,
      b ? edge(b, start, toSideways, s.toSide) : end,
    ];
    const wide = ([p, q]: Point[]) =>
      Math.abs(q.x - p.x) >= Math.abs(q.y - p.y);
    // Elbows face each other across x, else across y, else bend once from a side into a top or bottom.
    let [p, q] = ends();
    if (s.elbow) {
      [p, q] = ends(true);
      if (!wide([p, q]))
        [p, q] = wide(ends(false)) ? ends(true, false) : ends(false);
    }
    return {
      ...s,
      x: p.x,
      y: p.y,
      w: q.x - p.x,
      h: q.y - p.y,
      from: a?.id,
      to: b?.id,
      fromSide: a && s.fromSide,
      toSide: b && s.toSide,
    };
  });
};

// The side of a box nearest p, if it is within reach.
export const sideAt = (box: Box, p: Point, reach: number) => {
  const b = bounds(box);
  const gaps: [Side, number][] = [
    ['top', Math.abs(p.y - b.y)],
    ['right', Math.abs(b.x + b.w - p.x)],
    ['bottom', Math.abs(b.y + b.h - p.y)],
    ['left', Math.abs(p.x - b.x)],
  ];
  const [side, gap] = gaps.sort((a, b) => a[1] - b[1])[0];
  return gap <= reach ? side : undefined;
};

// Nudges a box so its centre lines up with another box's centre within reach, with a guide joining each match.
export const snap = (box: Box, others: Box[], reach: number) => {
  const mid = (s: Box) => {
    const b = bounds(s);
    return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  };
  const c = mid(box);
  const centres = others.map(mid);
  const nudge = (axis: 'x' | 'y') =>
    centres
      .map((o) => o[axis] - c[axis])
      .filter((d) => Math.abs(d) <= reach)
      .sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? 0;
  const d = { x: nudge('x'), y: nudge('y') };
  const at = { x: c.x + d.x, y: c.y + d.y };
  const guides = centres
    .filter((o) => Math.abs(o.x - at.x) < 0.01 || Math.abs(o.y - at.y) < 0.01)
    .map((o): [Point, Point] => [at, o]);
  return { ...d, guides };
};

// JetBrains Mono glyphs are 0.6em wide.
export const textSize = (text: string) => {
  const lines = text.split('\n');
  return {
    w: Math.max(...lines.map((l) => l.length)) * FONT * 0.6,
    h: lines.length * LINE,
  };
};

// Resize handles as fractions of the shape's w and h.
export const handles = (s: Shape): Point[] =>
  s.type === 'text'
    ? []
    : [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        ...(s.type === 'rect'
          ? [
              { x: 1, y: 0 },
              { x: 0, y: 1 },
            ]
          : []),
      ];

// Elbow ends leave bound shapes at right angles to their side, free ends along the longer axis.
export const route = (s: Shape, shapes: Shape[] = []): Point[] => {
  const a = { x: s.x, y: s.y };
  const b = { x: s.x + s.w, y: s.y + s.h };
  if (!s.elbow || !s.w || !s.h) return [a, b];
  const sideways = (p: Point, id?: string) => {
    const o = target(shapes, id);
    const r = o && bounds(o);
    return r ? p.x < r.x || p.x > r.x + r.w : Math.abs(s.w) >= Math.abs(s.h);
  };
  const across = sideways(a, s.from);
  if (across !== sideways(b, s.to))
    return [a, across ? { x: b.x, y: a.y } : { x: a.x, y: b.y }, b];
  const mx = a.x + s.w / 2;
  const my = a.y + s.h / 2;
  return across
    ? [a, { x: mx, y: a.y }, { x: mx, y: b.y }, b]
    : [a, { x: a.x, y: my }, { x: b.x, y: my }, b];
};

export const hit = (s: Shape, p: Point, tolerance: number, shapes: Shape[]) => {
  const b = bounds(s);
  const near =
    p.x >= b.x - tolerance &&
    p.x <= b.x + b.w + tolerance &&
    p.y >= b.y - tolerance &&
    p.y <= b.y + b.h + tolerance;
  if (s.type !== 'arrow' || !near) return near;
  const points = route(s, shapes);
  return points.slice(1).some((b, i) => {
    const a = points[i];
    const w = b.x - a.x;
    const h = b.y - a.y;
    const along = ((p.x - a.x) * w + (p.y - a.y) * h) / (w ** 2 + h ** 2 || 1);
    const t = Math.max(0, Math.min(1, along));
    return Math.hypot(p.x - a.x - t * w, p.y - a.y - t * h) <= tolerance;
  });
};

function paint(
  ctx: CanvasRenderingContext2D,
  shapes: Shape[],
  ink: string,
  scale: number,
  visible: Box,
  editingId?: string,
) {
  for (const s of shapes) {
    const b = bounds(s);
    const lines = s.text.split('\n');
    // Skip shapes off-screen, with room for strokes, arrowheads and text wider or taller than the shape.
    const mx =
      16 + Math.max(0, ...lines.map((l) => l.length * FONT * 0.6 - b.w));
    const my = 16 + Math.max(0, lines.length * LINE - b.h);
    if (
      b.x - mx > visible.x + visible.w ||
      b.x + b.w + mx < visible.x ||
      b.y - my > visible.y + visible.h ||
      b.y + b.h + my < visible.y
    )
      continue;
    ctx.strokeStyle = ctx.fillStyle = s.color ?? ink;
    const points = route(s, shapes);
    const [prev, end] = points.slice(-2);
    ctx.setLineDash(s.dotted ? [1, 6] : []);
    ctx.beginPath();
    if (s.type === 'rect') ctx.roundRect(s.x, s.y, s.w, s.h, 6);
    if (s.type === 'arrow') for (const q of points) ctx.lineTo(q.x, q.y);
    ctx.stroke();

    if (s.type === 'arrow') {
      const angle = Math.atan2(end.y - prev.y, end.x - prev.x);
      const length = Math.min(
        14,
        Math.hypot(end.x - prev.x, end.y - prev.y) / 2,
      );
      ctx.setLineDash([]);
      ctx.beginPath();
      for (const a of [angle - 0.45, angle + 0.45]) {
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - length * Math.cos(a), end.y - length * Math.sin(a));
      }
      ctx.stroke();
    }

    if (s.children?.length && b.w * scale > 8) {
      const f = frame(s);
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(f.k, f.k);
      paint(ctx, s.children, ink, scale * f.k, {
        x: (visible.x - f.x) / f.k,
        y: (visible.y - f.y) / f.k,
        w: visible.w / f.k,
        h: visible.h / f.k,
      });
      ctx.restore();
    }

    if (s.id === editingId) continue;
    const centred = s.type === 'rect';
    ctx.textAlign = centred ? 'center' : 'left';
    lines.forEach((line, i) =>
      ctx.fillText(
        line,
        centred ? b.x + b.w / 2 : b.x,
        // Canvas 'middle' sits 1px above where a textarea line box puts the glyphs.
        (s.children?.length
          ? b.y + 4 + (i + 0.5) * LINE
          : b.y + b.h / 2 + (i - (lines.length - 1) / 2) * LINE) + 1,
      ),
    );
  }
}

export function draw(
  ctx: CanvasRenderingContext2D,
  shapes: Shape[],
  view: View,
  colors: Colors,
  selected: Shape[] = [],
  editingId?: string,
  area?: Box,
  target?: Shape,
  guides: [Point, Point][] = [],
  ratio = devicePixelRatio,
) {
  const scale = ratio * view.zoom;
  ctx.setTransform(scale, 0, 0, scale, view.x * ratio, view.y * ratio);
  ctx.lineWidth = 2;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.font = `${FONT}px 'JetBrains Mono'`;
  ctx.textBaseline = 'middle';
  paint(
    ctx,
    shapes,
    colors.ink,
    scale,
    {
      x: -view.x / view.zoom,
      y: -view.y / view.zoom,
      w: ctx.canvas.width / scale,
      h: ctx.canvas.height / scale,
    },
    editingId,
  );

  ctx.strokeStyle = colors.accent;
  ctx.fillStyle = colors.surface;
  ctx.lineWidth = 1.5 / view.zoom;
  ctx.setLineDash([]);
  // One selected shape gets resize handles, several or an arrow's snap target get an outline each.
  const one = selected.length === 1 ? selected[0] : undefined;
  for (const s of target ? [...selected, target] : selected) {
    if (s === one && s.type !== 'text') continue;
    const b = bounds(s);
    ctx.beginPath();
    ctx.roundRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 4);
    ctx.stroke();
  }
  if (one)
    for (const f of handles(one)) {
      ctx.beginPath();
      ctx.arc(
        one.x + f.x * one.w,
        one.y + f.y * one.h,
        4 / view.zoom,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.stroke();
    }

  ctx.lineWidth = 1 / view.zoom;
  ctx.beginPath();
  for (const [a, b] of guides) {
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  ctx.stroke();

  if (!area) return;
  const b = bounds(area);
  ctx.fillStyle = colors.accent;
  ctx.globalAlpha = 0.08;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.globalAlpha = 1;
  ctx.strokeRect(b.x, b.y, b.w, b.h);
}

export function exportPng(shapes: Shape[]) {
  if (!shapes.length) return;
  const { x, y, w, h } = extent(shapes);
  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = LIGHT.surface;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  draw(
    ctx,
    shapes,
    { x: -x, y: -y, zoom: 1 },
    LIGHT,
    [],
    undefined,
    undefined,
    undefined,
    undefined,
    2,
  );
  const a = document.createElement('a');
  a.download = 'infinidraw.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
}
