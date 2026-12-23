import React from 'react';

/**
 * Splits text on sentence boundaries (`. `) without breaking decimal numbers (e.g. `1.5`, `2.250`)
 * or ellipses (`...`). Preserves line breaks if explicitly present.
 */
export function splitReadableSentences(text: string): string[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const result: string[] = [];
  const rawLines = normalized.split('\n');
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Split on ` · ` first if present as clause separator inside descriptions
    const dotParts = trimmed.split(/\s+·\s+/);
    for (const part of dotParts) {
      const p = part.trim();
      if (!p) continue;

      // Split on sentence-ending `. ` or `: ` when followed by an uppercase Vietnamese/ASCII letter
      // Skip decimals like `1.50` or `×1.4` because decimal points aren't followed by whitespace.
      const sentences: string[] = [];
      let start = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ch = p[i];
        const next = p[i + 1];
        if ((ch === '.' || ch === '!' || ch === '?') && next === ' ') {
          // Don't split on ellipsis `... ` or single-letter abbreviations
          if (i >= 2 && p[i - 1] === '.' && p[i - 2] === '.') continue;
          const prevChar = i > 0 ? p[i - 1] : '';
          if (/\d/.test(prevChar) && i + 2 < p.length && /[a-zà-ỹ]/.test(p[i + 2])) {
            continue;
          }
          const seg = p.slice(start, i + 1).trim();
          if (seg) sentences.push(seg);
          start = i + 2;
        }
      }
      const tail = p.slice(start).trim();
      if (tail) sentences.push(tail);
      result.push(...sentences);
    }
  }
  return result;
}

/**
 * Splits a trait breakpoint summary into an optional header (e.g. `MỐC TỐI THƯỢNG (...)`)
 * and individual bullet items so every stat/effect renders cleanly on its own line.
 */
export function parseBreakpointSummary(text: string): {
  header: string | null;
  items: string[];
} {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return { header: null, items: [] };

  let header: string | null = null;
  let rest = normalized;

  const capstoneMatch = normalized.match(/^(MỐC TỐI THƯỢNG(?:\s*\([^)]+\))?)\s*:\s*([\s\S]+)$/i);
  if (capstoneMatch) {
    header = capstoneMatch[1].trim();
    rest = capstoneMatch[2].trim();
  }

  const rawItems = rest
    .split(/\n+|\s+·\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // If a single item contains `. ` followed by a new clause, break it cleanly too
  const items: string[] = [];
  for (const item of rawItems) {
    if (item.length > 72 && item.includes('. ')) {
      items.push(...splitReadableSentences(item));
    } else {
      items.push(item);
    }
  }

  return { header, items };
}

function classifyLineTone(line: string): 'warning' | 'counter' | 'stat' | 'default' {
  const lower = line.toLowerCase();
  if (
    lower.startsWith('cái giá') ||
    lower.includes('huyết thuế') ||
    lower.includes('cấm giáp') ||
    lower.includes('kẹt nòng') ||
    lower.includes('giảm 50% lãi') ||
    lower.includes('bị vô hiệu') ||
    lower.includes('tắt toàn bộ') ||
    lower.startsWith('bất lợi')
  ) {
    return 'warning';
  }
  if (lower.startsWith('khắc ') || lower.startsWith('xung khắc')) {
    return 'counter';
  }
  if (
    /^\+\d/.test(line) ||
    lower.startsWith('giảm ') && (lower.includes('sát thương') || lower.includes('giá ') || lower.includes('phí '))
  ) {
    return 'stat';
  }
  return 'default';
}

export const ReadableTagline: React.FC<{
  text: string;
  compact?: boolean;
  className?: string;
}> = ({ text, compact = false, className = '' }) => {
  const lines = splitReadableSentences(text);
  if (lines.length <= 1) {
    return (
      <p className={`${compact ? 'text-[11px]' : 'text-[11.5px]'} leading-relaxed text-stone-300 ${className}`}>
        {text}
      </p>
    );
  }
  return (
    <div className={`space-y-1 ${compact ? 'text-[11px]' : 'text-[11.5px]'} leading-relaxed ${className}`}>
      {lines.map((line, idx) => {
        const tone = classifyLineTone(line);
        if (tone === 'warning') {
          return (
            <div
              key={idx}
              className="flex items-start gap-1.5 rounded border border-rose-500/30 bg-rose-950/35 px-2 py-1 text-rose-200"
            >
              <span className="mt-0.5 shrink-0 text-[9px] font-bold text-rose-400">▲</span>
              <span>{line}</span>
            </div>
          );
        }
        if (tone === 'counter') {
          return (
            <div
              key={idx}
              className="flex items-start gap-1.5 rounded border border-fuchsia-400/25 bg-fuchsia-950/25 px-2 py-0.5 text-[10.5px] text-fuchsia-200/95"
            >
              <span className="mt-0.5 shrink-0 text-[9px] text-fuchsia-300">⚔</span>
              <span>{line}</span>
            </div>
          );
        }
        return (
          <div key={idx} className={idx === 0 ? 'text-stone-200 font-medium' : 'text-stone-300'}>
            {line}
          </div>
        );
      })}
    </div>
  );
};

function isInlineStat(line: string): boolean {
  if (classifyLineTone(line) === 'warning' || classifyLineTone(line) === 'counter') {
    return false;
  }
  const trimmed = line.trim();
  if (trimmed.length > 52) return false;
  if (trimmed.includes(':')) return false;
  if (/^\+\d/.test(trimmed)) return true;
  if (/^giảm\s+\d+%\s+(?:sát thương|giá|phí|throne|mất)/i.test(trimmed)) return true;
  return false;
}

function groupBreakpointItems(items: string[]): Array<{ text: string; tone: 'warning' | 'counter' | 'stat' | 'default' }> {
  const grouped: Array<{ text: string; tone: 'warning' | 'counter' | 'stat' | 'default' }> = [];
  let statBuffer: string[] = [];

  const flushStats = () => {
    if (statBuffer.length === 0) return;
    grouped.push({
      text: statBuffer.join(', '),
      tone: 'stat',
    });
    statBuffer = [];
  };

  for (const item of items) {
    if (isInlineStat(item)) {
      statBuffer.push(item);
    } else {
      flushStats();
      grouped.push({
        text: item,
        tone: classifyLineTone(item),
      });
    }
  }
  flushStats();
  return grouped;
}

export const ReadableBreakpointSummary: React.FC<{
  text: string;
  compact?: boolean;
  capstone?: boolean;
}> = ({ text, compact = false, capstone = false }) => {
  const { header, items } = parseBreakpointSummary(text);
  const grouped = groupBreakpointItems(items);
  const textSize = compact ? 'text-[10.5px]' : 'text-[11.5px]';

  if (!header && grouped.length === 1) {
    const only = grouped[0];
    const isWarning = only.tone === 'warning';
    return (
      <div
        className={`${textSize} leading-relaxed ${
          isWarning ? 'text-rose-200/95' : capstone ? 'text-amber-50/95' : ''
        }`}
      >
        {isWarning && (
          <span aria-hidden="true" className="mr-1 text-[8px] font-bold text-rose-400">
            ▲
          </span>
        )}
        {only.text}
      </div>
    );
  }

  return (
    <div className={`space-y-1 ${textSize} leading-relaxed`}>
      {header && (
        <div className="font-mono-num text-[10px] font-bold uppercase tracking-wide text-amber-300/95">
          {header}
        </div>
      )}
      <ul className="space-y-0.5">
        {grouped.map((entry, idx) => {
          const isWarning = entry.tone === 'warning';
          const isStat = entry.tone === 'stat';
          const bulletClass = isWarning
            ? 'text-rose-400'
            : capstone
              ? 'text-amber-300'
              : isStat
                ? 'text-emerald-400'
                : 'text-amber-400/75';
          const itemClass = isWarning
            ? 'text-rose-200/95'
            : capstone
              ? 'text-amber-50/95'
              : '';
          return (
            <li key={idx} className={`flex items-start gap-1.5 ${itemClass}`}>
              <span
                aria-hidden="true"
                className={`mt-[4px] shrink-0 text-[8px] leading-none font-bold ${bulletClass}`}
              >
                {isWarning ? '▲' : '•'}
              </span>
              <span className="min-w-0 flex-1">{entry.text}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export const ReadableDescription: React.FC<{
  text: string;
  compact?: boolean;
  className?: string;
}> = ({ text, compact = false, className = '' }) => {
  const lines = splitReadableSentences(text);
  if (lines.length <= 1) {
    return (
      <p className={`${compact ? 'text-[11px]' : 'text-xs'} leading-relaxed ${className}`}>
        {text}
      </p>
    );
  }
  return (
    <div className={`space-y-1 ${compact ? 'text-[11px]' : 'text-xs'} leading-relaxed ${className}`}>
      {lines.map((line, idx) => {
        const tone = classifyLineTone(line);
        return (
          <div key={idx} className="flex items-start gap-1.5">
            <span
              aria-hidden="true"
              className={`mt-[5px] shrink-0 text-[7px] leading-none ${
                tone === 'warning' ? 'text-rose-400' : 'text-amber-400/70'
              }`}
            >
              {tone === 'warning' ? '▲' : '•'}
            </span>
            <span className={`min-w-0 flex-1 ${tone === 'warning' ? 'text-rose-200' : ''}`}>
              {line}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const ReadableDetailChips: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const parts = text
    .split(/\n+|\s+·\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return <span className={className}>{parts.join(', ')}</span>;
};
