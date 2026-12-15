const DEFAULT_CHUNK_SIZE = 4000;
const DEFAULT_OVERLAP = 300;

// How far back from the max chunk boundary we are willing to search for a
// "nice" break point (paragraph / sentence / whitespace).
const BOUNDARY_SEARCH_WINDOW = 500;

const SENTENCE_ENDERS = [". ", "! ", "? ", ".\n", "!\n", "?\n"];

/**
 * Finds the best place to end a chunk, preferring (in order):
 * paragraph break -> sentence break -> whitespace -> hard split.
 */
const findBreakPoint = (text, chunkStart, maxEnd) => {
  const searchZoneStart = Math.max(chunkStart, maxEnd - BOUNDARY_SEARCH_WINDOW);

  const paragraphIdx = text.lastIndexOf("\n\n", maxEnd);
  if (paragraphIdx >= searchZoneStart && paragraphIdx > chunkStart) {
    return paragraphIdx + 2;
  }

  let bestSentenceIdx = -1;
  for (const ender of SENTENCE_ENDERS) {
    const idx = text.lastIndexOf(ender, maxEnd);
    if (idx >= searchZoneStart && idx > chunkStart && idx > bestSentenceIdx) {
      bestSentenceIdx = idx + ender.length;
    }
  }
  if (bestSentenceIdx !== -1) {
    return bestSentenceIdx;
  }

  const spaceIdx = text.lastIndexOf(" ", maxEnd);
  if (spaceIdx >= searchZoneStart && spaceIdx > chunkStart) {
    return spaceIdx + 1;
  }

  // Hard character split — last resort.
  return maxEnd;
};

/**
 * Splits cleaned text into ordered, overlapping chunks.
 * Character-based only — no AI tokenizers, no LangChain.
 */
const splitText = (text, options = {}) => {
  const chunkSize = options.chunkSize || DEFAULT_CHUNK_SIZE;
  const overlap = options.overlap ?? DEFAULT_OVERLAP;

  if (!text || typeof text !== "string") {
    return [];
  }

  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return [];
  }

  if (trimmed.length <= chunkSize) {
    return [trimmed];
  }

  const chunks = [];
  const textLength = trimmed.length;
  let cursor = 0;

  while (cursor < textLength) {
    const maxEnd = Math.min(cursor + chunkSize, textLength);

    let endIdx;
    if (maxEnd >= textLength) {
      endIdx = textLength;
    } else {
      endIdx = findBreakPoint(trimmed, cursor, maxEnd);
      if (endIdx <= cursor) {
        endIdx = maxEnd;
      }
    }

    const chunk = trimmed.slice(cursor, endIdx).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    if (endIdx >= textLength) {
      break;
    }

    const nextCursor = endIdx - overlap;
    // Guarantee forward progress — never allow an infinite loop.
    cursor = nextCursor > cursor ? nextCursor : endIdx;
  }

  return chunks;
};

export default splitText;