import { expect, it } from 'vitest';
import { draw, FONT, frame, grow, LINE, route, type Shape } from './shapes';

const arrow = (w: number, h: number, elbow = true): Shape => ({
  id: 'a',
  type: 'arrow',
  x: 0,
  y: 0,
  w,
  h,
  dotted: false,
  text: '',
  elbow,
});

it('bends a wide elbow arrow horizontally, vertically then horizontally at mid x', () => {
  expect(route(arrow(200, -100))).toEqual([
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: -100 },
    { x: 200, y: -100 },
  ]);
});

it('bends a tall elbow arrow vertically, horizontally then vertically at mid y', () => {
  expect(route(arrow(-50, 300))).toEqual([
    { x: 0, y: 0 },
    { x: 0, y: 150 },
    { x: -50, y: 150 },
    { x: -50, y: 300 },
  ]);
});

it('keeps an elbow arrow straight when it is already level or upright', () => {
  expect(route(arrow(0, 80))).toEqual([
    { x: 0, y: 0 },
    { x: 0, y: 80 },
  ]);
  expect(route(arrow(80, 0))).toHaveLength(2);
});

it('routes a straight arrow end to end', () => {
  expect(route(arrow(200, 100, false))).toEqual([
    { x: 0, y: 0 },
    { x: 200, y: 100 },
  ]);
});

// Every canvas call made while drawing, with the font and stroke colour at the time.
const calls = (shapes: Shape[]) => {
  const log: {
    k: string | symbol;
    args: never[];
    font: string;
    stroke: unknown;
  }[] = [];
  const ctx = new Proxy(
    {
      canvas: { width: 100, height: 100 },
    } as Partial<CanvasRenderingContext2D>,
    {
      get: (t, k) =>
        Reflect.get(t, k) ??
        ((...args: never[]) =>
          log.push({ k, args, font: String(t.font), stroke: t.strokeStyle })),
    },
  ) as never;
  draw(
    ctx,
    shapes,
    { x: 0, y: 0, zoom: 1 },
    { ink: '', accent: '', surface: '' },
    [],
    undefined,
    undefined,
    undefined,
    [],
    1,
  );
  return log;
};
const drawn = (shapes: Shape[]) =>
  calls(shapes)
    .filter((c) => c.k === 'fillText')
    .map((c) => c.args[0] as string);
const rect = (text: string, x: number, w: number, h = 30): Shape => ({
  ...arrow(w, h, false),
  id: text,
  type: 'rect',
  x,
  y: 10,
  text,
});

it('draws only shapes that reach into view, counting labels that spill past their rectangle', () => {
  expect(
    drawn([
      rect('edge', -50, 60),
      rect('gone', 200, 60),
      { ...rect('a b c d e f g h i j', 10, 40), y: -150 },
    ]),
  ).toEqual(['edge', ...'abcdefghij']);
});

it('wraps a rectangle label at spaces to fit inside the box', () => {
  const lines = drawn([rect('the quick brown fox jumps', 0, 120, 80)]);
  expect(lines).toEqual(['the quick', 'brown fox', 'jumps']);
  for (const l of lines) expect(l.length * FONT * 0.6).toBeLessThanOrEqual(104);
});

it('keeps explicit line breaks and splits a word too long for the box', () => {
  expect(drawn([rect('a\n\nsupercalifragilistic', 0, 120, 100)])).toEqual([
    'a',
    '',
    'supercalif',
    'ragilistic',
  ]);
});

it('wraps a rectangle drawn right to left', () => {
  expect(drawn([rect('the quick brown fox jumps', 120, -120, 80)])).toEqual([
    'the quick',
    'brown fox',
    'jumps',
  ]);
});

const inner = rect('inner', 0, 100, 50);
const boxed = (text: string, children = [inner], h = 100) => ({
  ...rect(text, 0, 200, h),
  children,
});
const texts = (shapes: Shape[]) =>
  calls(shapes).filter((c) => c.k === 'fillText');
const glyph = (shapes: Shape[]) =>
  calls(shapes).filter((c) => c.k === 'moveTo' || c.k === 'lineTo');

it('draws a box with content like any other box, with no preview of what is inside', () => {
  expect(calls([boxed('api')]).filter((c) => c.k === 'roundRect')).toHaveLength(
    1,
  );
  expect(drawn([boxed('api')])).toEqual(['api']);
  expect(texts([boxed('api\nthe service')])).toEqual(
    texts([boxed('api\nthe service', [])]),
  );
});

it('draws the first paragraph of a box label bold as its title and the rest as its description', () => {
  const fonts = texts([rect('the quick brown fox\njumps over', 0, 120, 100)]);
  expect(fonts.map((c) => [c.args[0], c.font.startsWith('bold ')])).toEqual([
    ['the quick', true],
    ['brown fox', true],
    ['jumps over', false],
  ]);
  expect(texts([{ ...rect('hi\nthere', 0, 0, 0), type: 'text' }])).toSatisfy(
    (cs: { font: string }[]) => cs.every((c) => !c.font.includes('bold')),
  );
});

it('marks a box with content with a solid layers glyph in its bottom-right corner', () => {
  expect(glyph([boxed('api', [])])).toEqual([]);
  const box = { ...boxed('api'), dotted: true, color: '#e03131' };
  const log = calls([box]);
  const strokes = glyph([box]);
  expect(strokes.length).toBeGreaterThan(3);
  for (const { args, stroke } of strokes) {
    expect(args[0]).toBeGreaterThan(200 - 24);
    expect(args[0]).toBeLessThan(200);
    expect(args[1]).toBeGreaterThan(10 + 100 - 24);
    expect(args[1]).toBeLessThan(10 + 100);
    expect(stroke).toBe('#e03131');
  }
  const dashes = log
    .slice(0, log.indexOf(strokes[0]))
    .filter((c) => c.k === 'setLineDash');
  expect(dashes.at(-1)!.args[0]).toEqual([]);
});

it('grows a box with content far enough that its label never reaches the glyph', () => {
  const box = grow(boxed('word '.repeat(24).trim(), [inner], 30));
  expect(glyph([box])).not.toEqual([]);
  const bottom = Math.max(...texts([box]).map((c) => c.args[2])) + LINE / 2;
  expect(Math.min(...glyph([box]).map((c) => c.args[1]))).toBeGreaterThan(
    bottom,
  );
});

it('maps the inner canvas onto the whole box face, however long the label', () => {
  expect(frame(boxed('line\n'.repeat(19) + 'line', [inner], 100))).toEqual(
    frame(boxed('', [inner], 100)),
  );
});
