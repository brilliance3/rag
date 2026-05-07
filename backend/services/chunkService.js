import { cleanRawText } from "../utils/textCleaner.js";

/**
 * Paragraph-first chunking with length cap and overlap (character-based).
 */
export function chunkText(rawText, options = {}) {
  const chunkSize = Number(options.chunkSize) || 500;
  const chunkOverlap = Number(options.chunkOverlap) || 100;
  const maxChunks = Number(options.maxChunks) || 100;
  const separator = options.separator || "paragraph";

  const normalized = cleanRawText(rawText);
  if (!normalized) return [];

  if (separator === "fixed") {
    return fixedChunks(normalized, chunkSize, chunkOverlap, maxChunks);
  }

  const segments =
    separator === "sentence"
      ? splitSentences(normalized)
      : splitParagraphs(normalized);

  const units = segments.length ? segments : [normalized];
  return mergeUnits(units, chunkSize, chunkOverlap, maxChunks);
}

function splitParagraphs(text) {
  return text
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function fixedChunks(text, chunkSize, chunkOverlap, maxChunks) {
  const step = Math.max(1, chunkSize - chunkOverlap);
  const out = [];
  for (let i = 0; i < text.length && out.length < maxChunks; i += step) {
    out.push(text.slice(i, i + chunkSize));
  }
  return out.map((content, i) => ({
    chunkIndex: i + 1,
    content,
    charLength: content.length,
  }));
}

function mergeUnits(units, chunkSize, chunkOverlap, maxChunks) {
  const out = [];
  let buffer = "";

  const emit = (text) => {
    const t = text.trim();
    if (!t || out.length >= maxChunks) return;
    out.push(t);
  };

  const shrinkTail = (text) => {
    if (text.length <= chunkOverlap) return text;
    return text.slice(-chunkOverlap);
  };

  for (const unit of units) {
    const candidate = buffer ? `${buffer}\n\n${unit}` : unit;

    if (candidate.length <= chunkSize) {
      buffer = candidate;
      continue;
    }

    if (buffer) {
      emit(buffer);
      if (out.length >= maxChunks) break;
      const tail = shrinkTail(out[out.length - 1]);
      buffer = tail ? `${tail}\n\n${unit}` : unit;
    } else {
      buffer = unit;
    }

    while (buffer.length > chunkSize && out.length < maxChunks) {
      const piece = buffer.slice(0, chunkSize);
      emit(piece);
      buffer = shrinkTail(piece) + buffer.slice(chunkSize);
    }
  }

  if (buffer.trim() && out.length < maxChunks) {
    let rest = buffer.trim();
    while (rest.length > chunkSize && out.length < maxChunks) {
      emit(rest.slice(0, chunkSize));
      rest = shrinkTail(out[out.length - 1]) + rest.slice(chunkSize);
    }
    if (rest && out.length < maxChunks) emit(rest);
  }

  return out.slice(0, maxChunks).map((content, i) => ({
    chunkIndex: i + 1,
    content,
    charLength: content.length,
  }));
}
