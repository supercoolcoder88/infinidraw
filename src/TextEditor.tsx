import { bounds, FONT, INSET, type Shape, type View } from './shapes';

export function TextEditor(p: {
  shape: Shape;
  view: View;
  caret: number;
  onChange: (text: string) => void;
  onDone: () => void;
}) {
  const { shape, view } = p;
  const box = bounds(shape);
  const rect = shape.type === 'rect';
  const width = (box.w - 2 * INSET) * view.zoom;
  const title = shape.text.split('\n')[0];
  return (
    <div
      className={`fixed box-content grid items-center ${rect ? 'justify-items-center text-center' : 'justify-items-start'}`}
      style={{
        left: box.x * view.zoom + view.x,
        top: box.y * view.zoom + view.y,
        width: box.w * view.zoom,
        height: box.h * view.zoom,
        fontSize: FONT * view.zoom,
      }}
    >
      <textarea
        autoFocus
        className={`col-start-1 row-start-1 field-sizing-content min-w-[1ch] resize-none overflow-hidden leading-tight outline-none [text-align:inherit] ${rect ? 'whitespace-pre-wrap wrap-anywhere text-transparent' : 'whitespace-pre'}`}
        style={{
          color: rect ? undefined : shape.color,
          caretColor: shape.color,
          width: rect ? width : undefined,
        }}
        value={shape.text}
        onChange={(e) => p.onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()}
        onFocus={(e) => e.currentTarget.setSelectionRange(p.caret, p.caret)}
        onBlur={p.onDone}
      />
      {rect && (
        // Mirrors the textarea so the title can be bold; the zero-width space keeps a trailing newline's line.
        <div
          aria-hidden
          className="pointer-events-none col-start-1 row-start-1 whitespace-pre-wrap wrap-anywhere leading-tight"
          style={{ color: shape.color, width }}
        >
          <b>{title}</b>
          {shape.text.slice(title.length)}
          {'\u200b'}
        </div>
      )}
    </div>
  );
}
