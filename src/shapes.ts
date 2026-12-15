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
export const INSET = 8;
const PAD = 24;
const GAP = 4;
const GLYPH = 12;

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

// A rectangle's inner canvas sits on its face: parent = frame + inner * k.
export const frame = (s: Shape) => {
  if (frames.has(s)) return frames.get(s)!;
  const b = bounds(s);
  const c = extent(s.children ?? []);
  const k = Math.min((b.w || 1) / Math.max(c.w, 2000), (b.h || 1) / c.h);
  const f = {
    k,
    x: b.x + b.w / 2 - (c.x + c.w / 2) * k,
    y: b.y + b.h / 2 - (c.y + c.h / 2) * k,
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
  const next = shapes.map((s) => {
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
  // Ends sharing a side spread evenly along it, ordered by where their other end lies.
  const sides = new Map<
    string,
    { s: Shape; start: boolean; across: boolean; len: number; at: number }[]
  >();
  for (const s of next)
    for (const start of [true, false]) {
      const o = s.type === 'arrow' && target(shapes, start ? s.from : s.to);
      if (!o) continue;
      const r = bounds(o);
      const p = start ? { x: s.x, y: s.y } : { x: s.x + s.w, y: s.y + s.h };
      const q = start ? { x: s.x + s.w, y: s.y + s.h } : { x: s.x, y: s.y };
      const across = p.x < r.x || p.x > r.x + r.w;
      const key = `${o.id} ${across} ${across ? p.x > r.x : p.y > r.y}`;
      const end = {
        s,
        start,
        across,
        len: across ? r.h : r.w,
        at: across ? q.y : q.x,
      };
      sides.set(key, [...(sides.get(key) ?? []), end]);
    }
  for (const group of sides.values())
    if (group.length > 1)
      group
        .sort((a, b) => a.at - b.at)
        .forEach(({ s, start, across, len }, i) => {
          const d = ((i + 1) / (group.length + 1) - 0.5) * len;
          const [pos, size] = across
            ? (['y', 'h'] as const)
            : (['x', 'w'] as const);
          if (start) s[pos] += d;
          s[size] += start ? -d : d;
        });
  return next;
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

// Breaks text at spaces, or mid-word when a word alone is too wide, so each line fits width.
export const wrap = (text: string, width: number) => {
  const max = Math.max(1, Math.floor(width / (FONT * 0.6)));
  return text.split('\n').flatMap((paragraph) => {
    const lines: string[] = [];
    let line = '';
    for (const word of paragraph.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (next.length <= max) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = word;
      for (; line.length > max; line = line.slice(max))
        lines.push(line.slice(0, max));
    }
    return [...lines, line];
  });
};

const label = (s: Shape) =>
  s.type === 'rect'
    ? wrap(s.text, Math.abs(s.w) - 2 * INSET)
    : s.text.split('\n');

// The text offset nearest to p, laid out as the canvas draws it in monospace.
export const caretAt = (s: Shape, p: Point) => {
  const b = bounds(s);
  const lines = label(s);
  const i = Math.round((p.y - b.y - b.h / 2) / LINE + (lines.length - 1) / 2);
  const row = Math.max(0, Math.min(lines.length - 1, i));
  let at = 0;
  for (const line of lines.slice(0, row + 1))
    at = s.text.indexOf(line, at) + line.length;
  const line = lines[row];
  const left =
    s.type === 'rect' ? b.x + b.w / 2 - (line.length * FONT * 0.6) / 2 : b.x;
  const col = Math.round((p.x - left) / (FONT * 0.6));
  return at - line.length + Math.max(0, Math.min(line.length, col));
};

// The centre of the layers glyph a rectangle with content shows in its bottom-right corner.
export const glyph = (s: Shape) => {
  const b = bounds(s);
  return { x: b.x + b.w - INSET - GLYPH / 2, y: b.y + b.h - INSET - GLYPH / 2 };
};
export const onGlyph = (s: Shape, p: Point) =>
  s.type === 'rect' &&
  !!s.children?.length &&
  Math.hypot(p.x - glyph(s).x, p.y - glyph(s).y) <= GLYPH;

// A rectangle grows downwards until its wrapped label fits, clear of the content glyph above and below.
export const grow = (s: Shape) => {
  const room = 8 + (s.children?.length ? 2 * (INSET + GLYPH) : 0);
  const by =
    s.type === 'rect' && s.text
      ? label(s).length * LINE + room - Math.abs(s.h)
      : 0;
  if (by <= 0) return s;
  return s.h < 0 ? { ...s, y: s.y + by, h: s.h - by } : { ...s, h: s.h + by };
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
  visible: Box,
  editingId?: string,
) {
  for (const s of shapes) {
    const b = bounds(s);
    const lines = label(s);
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
    if (s.type === 'rect') ctx.roundRect(s.x, s.y, s.w, s.h, 2);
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
      ctx.moveTo(end.x, end.y);
      for (const a of [angle - 0.4, angle + 0.4])
        ctx.lineTo(end.x - length * Math.cos(a), end.y - length * Math.sin(a));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // A layers glyph in the bottom-right corner marks a box with content inside.
    if (s.type === 'rect' && s.children?.length) {
      const { x } = glyph(s);
      const y = glyph(s).y - GLYPH / 2 + 3;
      ctx.setLineDash([]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const [dy, up] of [
        [0, -3],
        [0, 3],
        [5, 3],
      ]) {
        ctx.moveTo(x - GLYPH / 2, y + dy);
        ctx.lineTo(x, y + dy + up);
        ctx.lineTo(x + GLYPH / 2, y + dy);
      }
      ctx.stroke();
      ctx.lineWidth = 2;
    }

    if (s.id === editingId) continue;
    const centred = s.type === 'rect';
    // The first paragraph of a rectangle's label is its title.
    const title = centred
      ? wrap(s.text.split('\n')[0], b.w - 2 * INSET).length
      : 0;
    ctx.textAlign = centred ? 'center' : 'left';
    lines.forEach((line, i) => {
      ctx.font = `${i < title ? 'bold ' : ''}${FONT}px 'JetBrains Mono'`;
      ctx.fillText(
        line,
        centred ? b.x + b.w / 2 : b.x,
        // Canvas 'middle' sits 1px above where a textarea line box puts the glyphs.
        b.y + b.h / 2 + (i - (lines.length - 1) / 2) * LINE + 1,
      );
    });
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
  ctx.textBaseline = 'middle';
  paint(
    ctx,
    shapes,
    colors.ink,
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
    ctx.rect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
    ctx.stroke();
  }
  if (one)
    for (const f of handles(one)) {
      const r = 3.5 / view.zoom;
      ctx.beginPath();
      ctx.rect(one.x + f.x * one.w - r, one.y + f.y * one.h - r, 2 * r, 2 * r);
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
