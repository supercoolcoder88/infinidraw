import { expect, it } from 'vitest';
import { draw, route, type Shape } from './shapes';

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

it('draws only shapes that reach into view, counting labels that spill past their rectangle', () => {
  const drawn: string[] = [];
  const ctx = new Proxy(
    { canvas: { width: 100, height: 100 } },
    {
      get: (t, k) =>
        Reflect.get(t, k) ??
        ((text: string) => k === 'fillText' && drawn.push(text)),
    },
  ) as never;
  const rect = (text: string, x: number, w: number): Shape => ({
    ...arrow(w, 30, false),
    id: text,
    type: 'rect',
    x,
    y: 10,
    text,
  });
  draw(
    ctx,
    [
      rect('edge', -50, 60),
      rect('gone', 200, 60),
      rect('a label long enough to spill into view', -150, 20),
    ],
    { x: 0, y: 0, zoom: 1 },
    { ink: '', accent: '', surface: '' },
    [],
    undefined,
    undefined,
    undefined,
    [],
    1,
  );
  expect(drawn).toEqual(['edge', 'a label long enough to spill into view']);
});
