// Writing fields for the Schrijven exam. The real exam has no spelling check and no
// autocorrection (regulation, docs/schrijven-rubric.md), so every field turns off what the
// browser lets us turn off: spell check, autocorrect, autocapitalise, autocomplete, the browser's
// writing suggestions and the common writing extensions. A phone keyboard may still correct
// words on its own; the exam intro warns about that (CLAUDE.md, 2026-12-24).
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ClipboardEvent, KeyboardEvent } from 'react';

const NO_ASSIST_ATTRS: Record<string, string> = {
  writingsuggestions: 'false',    // Chrome's built-in writing suggestions
  'data-gramm': 'false',          // Grammarly
  'data-gramm_editor': 'false',
  'data-enable-grammarly': 'false',
  'data-lt-active': 'false',      // LanguageTool
};

/** Sets the attributes React has no prop for. */
function useNoAssist(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    for (const [k, v] of Object.entries(NO_ASSIST_ATTRS)) el.setAttribute(k, v);
  }, [ref]);
}

const plain = (s: string | null) => (s ?? '').replace(/\u00a0/g, ' ');

const insertPlain = (e: ClipboardEvent<HTMLElement>) => {
  e.preventDefault();
  const text = e.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ');
  document.execCommand('insertText', false, text);
};

/**
 * The gap inside a sentence (tasks 1–4): the answer runs on right after the cue, on the same
 * line, and wraps with the text. One sentence, so Enter does not start a new line.
 */
export function InlineGap({ value, onChange, disabled, label }: {
  value: string;
  onChange: (text: string) => void;
  disabled?: boolean;
  label: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useNoAssist(ref);
  // Uncontrolled while typing: write the text only when it differs (first render, a reset),
  // otherwise the caret would jump to the start.
  // A typed space at the end comes in as a no-break space (U+00A0): compare without it, or the
  // text would be rewritten after every space and the caret would jump to the start.
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && plain(el.textContent) !== value) el.textContent = value;
  }, [value]);

  return (
    <span
      ref={ref}
      role="textbox"
      aria-label={label}
      aria-multiline="false"
      contentEditable={!disabled}
      suppressContentEditableWarning
      spellCheck={false}
      autoCorrect="off"
      autoCapitalize="off"
      inputMode="text"
      data-empty={value.trim() === '' ? 'true' : 'false'}
      onInput={(e) => onChange(plain(e.currentTarget.textContent))}
      onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter') e.preventDefault(); }}
      onPaste={insertPlain}
      onDrop={(e) => e.preventDefault()}
      // Like the booklet: the answer is written on a line after the cue. The faint tint shows
      // where to tap; the learner's text is pen blue.
      className="sw-gap outline-none px-0.5 border-b border-[#1f2937] bg-[#eef4ff] text-[#1d4ed8]
        focus:bg-[#dfeaff] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
    />
  );
}

/**
 * A field that grows with its text.
 * - `lines`: one sentence between two others (tasks 5–7) on ruled lines, as in the booklet.
 * - `box`: a whole text (8–10) inside the e-mail window or text box; Enter makes a new paragraph.
 */
export function GrowingField({ value, onChange, disabled, label, rows, variant, placeholder, noNewlines = false }: {
  value: string;
  onChange: (text: string) => void;
  disabled?: boolean;
  label: string;
  rows: number;
  variant: 'lines' | 'box';
  placeholder?: string;
  noNewlines?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useNoAssist(ref);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      aria-label={label}
      value={value}
      rows={rows}
      disabled={disabled}
      placeholder={placeholder}
      spellCheck={false}
      autoCorrect="off"
      autoCapitalize="off"
      autoComplete="off"
      onChange={(e) => onChange(noNewlines ? e.target.value.replace(/\n/g, ' ') : e.target.value)}
      onKeyDown={(e) => { if (noNewlines && e.key === 'Enter') e.preventDefault(); }}
      className={`block w-full resize-none overflow-hidden bg-transparent text-[15px] text-[#1d4ed8] outline-none
        placeholder:text-[#9ca3af] disabled:opacity-80 ${variant === 'lines'
          ? 'sw-lines px-0.5 py-0 focus:bg-[#f5f8ff]'
          : 'p-0 leading-relaxed'}`}
    />
  );
}
