export interface Point2D {
  x: number;
  y: number;
}

/**
 * Clip a convex polygon against a half-plane a*x + b*y <= c using Sutherland-Hodgman.
 */
function clipPolygonHalfPlane(
  poly: Point2D[],
  a: number,
  b: number,
  c: number
): Point2D[] {
  if (poly.length === 0) {
    return [];
  }

  const output: Point2D[] = [];
  const evalFn = (p: Point2D) => a * p.x + b * p.y - c;

  for (let i = 0; i < poly.length; i += 1) {
    const curr = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const currVal = evalFn(curr);
    const prevVal = evalFn(prev);
    const currInside = currVal <= 1e-6;
    const prevInside = prevVal <= 1e-6;

    if (currInside) {
      if (!prevInside) {
        const denom = prevVal - currVal;
        if (Math.abs(denom) > 1e-9) {
          const t = prevVal / denom;
          output.push({
            x: prev.x + t * (curr.x - prev.x),
            y: prev.y + t * (curr.y - prev.y),
          });
        }
      }
      output.push(curr);
    } else if (prevInside) {
      const denom = prevVal - currVal;
      if (Math.abs(denom) > 1e-9) {
        const t = prevVal / denom;
        output.push({
          x: prev.x + t * (curr.x - prev.x),
          y: prev.y + t * (curr.y - prev.y),
        });
      }
    }
  }

  return output;
}

export function formatPolygonPoints(poly: Point2D[]): string {
  return poly.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
}

/**
 * Generates exact mathematically clipped 45-degree diagonal stripes (x + y between c1 and c2)
 * inside a rectangle [rx, ry, rx + rw, ry + rh]. Zero <clipPath> or <pattern> required.
 */
export function generateDiagonalStripes(
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  stripeWidth: number,
  pitch: number,
  offset = 0
): string[] {
  const rect: Point2D[] = [
    { x: rx, y: ry },
    { x: rx + rw, y: ry },
    { x: rx + rw, y: ry + rh },
    { x: rx, y: ry + rh },
  ];

  // Diagonal projection along s = x + y (bottom-left to top-right "/" bands)
  // Scale width & pitch by sqrt(2) because |grad(x + y)| = sqrt(2)
  const stepS = pitch * Math.SQRT2;
  const bandS = stripeWidth * Math.SQRT2;
  const minS = rx + ry - stepS;
  const maxS = rx + rw + ry + rh + stepS;

  const polygons: string[] = [];
  for (let start = minS + offset; start <= maxS; start += stepS) {
    const end = start + bandS;
    // x + y >= start  =>  -x - y <= -start
    // x + y <= end    =>   x + y <= end
    let poly = clipPolygonHalfPlane(rect, -1, -1, -start);
    poly = clipPolygonHalfPlane(poly, 1, 1, end);
    if (poly.length >= 3) {
      polygons.push(formatPolygonPoints(poly));
    }
  }

  return polygons;
}

/**
 * Generates rotated rectangle corner points as an SVG polygon points string.
 */
export function generateRotatedRectPoints(
  x: number,
  y: number,
  width: number,
  height: number,
  angleDeg: number
): string {
  const cx = x + width / 2;
  const cy = y + height / 2;
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const corners: Point2D[] = [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height },
  ];

  const rotated = corners.map((p) => {
    const dx = p.x - cx;
    const dy = p.y - cy;
    return {
      x: cx + dx * cos - dy * sin,
      y: cy + dx * sin + dy * cos,
    };
  });

  return formatPolygonPoints(rotated);
}

/**
 * Generates alternating vintage airmail diagonal border dashes clipped cleanly
 * to the 4 perimeter strips of a rectangular frame.
 */
export interface AirmailDash {
  points: string;
  colorIndex: 0 | 1;
}

export function generateAirmailBorderDashes(
  frameX: number,
  frameY: number,
  frameW: number,
  frameH: number,
  bandThickness: number
): AirmailDash[] {
  const strips = [
    // Top strip
    { x: frameX, y: frameY, w: frameW, h: bandThickness },
    // Bottom strip
    { x: frameX, y: frameY + frameH - bandThickness, w: frameW, h: bandThickness },
    // Left strip (between top and bottom)
    {
      x: frameX,
      y: frameY + bandThickness,
      w: bandThickness,
      h: frameH - bandThickness * 2,
    },
    // Right strip (between top and bottom)
    {
      x: frameX + frameW - bandThickness,
      y: frameY + bandThickness,
      w: bandThickness,
      h: frameH - bandThickness * 2,
    },
  ];

  const dashWidth = 14;
  const gapWidth = 9;
  const pitch = dashWidth + gapWidth;
  const stepS = pitch * Math.SQRT2;
  const bandS = dashWidth * Math.SQRT2;

  const minS = frameX + frameY - stepS;
  const maxS = frameX + frameW + frameY + frameH + stepS;

  const dashes: AirmailDash[] = [];

  for (const strip of strips) {
    const rect: Point2D[] = [
      { x: strip.x, y: strip.y },
      { x: strip.x + strip.w, y: strip.y },
      { x: strip.x + strip.w, y: strip.y + strip.h },
      { x: strip.x, y: strip.y + strip.h },
    ];

    let index = 0;
    for (let start = minS; start <= maxS; start += stepS) {
      const end = start + bandS;
      let poly = clipPolygonHalfPlane(rect, -1, -1, -start);
      poly = clipPolygonHalfPlane(poly, 1, 1, end);
      if (poly.length >= 3) {
        dashes.push({
          points: formatPolygonPoints(poly),
          colorIndex: (index % 2) as 0 | 1,
        });
      }
      index += 1;
    }
  }

  return dashes;
}

/**
 * Generates a pure-vector scalloped wax seal path centered at (0, 0).
 */
export function generateWaxSealPath(
  outerRadius: number,
  lobes = 16,
  amplitude = 2.1
): string {
  const steps = lobes * 8;
  const parts: string[] = [];

  for (let i = 0; i < steps; i += 1) {
    const theta = (i / steps) * Math.PI * 2;
    const r = outerRadius + Math.sin(theta * lobes) * amplitude;
    const x = Math.cos(theta) * r;
    const y = Math.sin(theta) * r;
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

/**
 * Deterministic serif width estimator (calibrated for Times / Georgia PDF-safe fonts)
 * so wrapped lines match identically between browser preview and svg2pdf.js output.
 */
function estimateCharWidthRatio(ch: string): number {
  if (ch === ' ') return 0.27;
  if ("ilIj!|.,:;'`".includes(ch)) return 0.3;
  if ('frt()[]{}"-'.includes(ch)) return 0.36;
  if ('mwMW'.includes(ch)) return 0.82;
  if (ch === '—' || ch === '–') return 0.84;
  if (ch >= 'A' && ch <= 'Z') {
    if ('CGODQ'.includes(ch)) return 0.72;
    return 0.66;
  }
  if (ch >= '0' && ch <= '9') return 0.52;
  return 0.48;
}

export function estimateTextWidth(text: string, fontSize: number): number {
  let ratioSum = 0;
  for (let i = 0; i < text.length; i += 1) {
    ratioSum += estimateCharWidthRatio(text[i]);
  }
  // 1.05 safety margin prevents right-edge overrun across macOS/Windows/PDF metrics
  return ratioSum * fontSize * 1.05;
}

export interface WrappedLine {
  text: string;
  isParagraphEnd: boolean;
}

function wrapSingleParagraph(
  paragraph: string,
  maxWidthPt: number,
  fontSize: number
): string[] {
  const trimmed = paragraph.trim();
  if (!trimmed) {
    return [];
  }

  const words = trimmed.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize) <= maxWidthPt) {
      currentLine = candidate;
      continue;
    }

    if (currentLine) {
      lines.push(currentLine);
      currentLine = '';
    }

    // Handle unusually long unbroken words gracefully
    if (estimateTextWidth(word, fontSize) <= maxWidthPt) {
      currentLine = word;
    } else {
      let chunk = '';
      for (const char of word) {
        if (estimateTextWidth(chunk + char, fontSize) <= maxWidthPt || chunk.length === 0) {
          chunk += char;
        } else {
          lines.push(chunk);
          chunk = char;
        }
      }
      currentLine = chunk;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

export interface FittedBodyLayout {
  fontSize: number;
  lineHeight: number;
  paragraphGap: number;
  lines: WrappedLine[];
  totalHeight: number;
}

/**
 * Wraps multi-paragraph letter text and auto-fits font size cleanly into available vertical space.
 */
export function layoutLetterBody(
  rawBody: string,
  maxWidthPt: number,
  maxHeightPt: number
): FittedBodyLayout {
  const normalized = rawBody.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return {
      fontSize: 14,
      lineHeight: 24,
      paragraphGap: 0,
      lines: [],
      totalHeight: 0,
    };
  }

  // Split on explicit blank lines or single newlines into distinct paragraphs
  const paragraphs = normalized
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const candidateSizes = [14.5, 13.8, 13, 12.2, 11.4, 10.6, 9.8];

  let best: FittedBodyLayout | null = null;

  for (const fontSize of candidateSizes) {
    const lineHeight = Number((fontSize * 1.66).toFixed(2));
    const paragraphGap = Number((fontSize * 0.65).toFixed(2));
    const lines: WrappedLine[] = [];

    paragraphs.forEach((paragraph, pIndex) => {
      const wrapped = wrapSingleParagraph(paragraph, maxWidthPt, fontSize);
      wrapped.forEach((lineText, lIndex) => {
        lines.push({
          text: lineText,
          isParagraphEnd:
            lIndex === wrapped.length - 1 && pIndex < paragraphs.length - 1,
        });
      });
    });

    const paragraphBreaks = lines.filter((line) => line.isParagraphEnd).length;
    const totalHeight =
      lines.length * lineHeight + paragraphBreaks * paragraphGap;

    best = {
      fontSize,
      lineHeight,
      paragraphGap,
      lines,
      totalHeight,
    };

    if (totalHeight <= maxHeightPt) {
      return best;
    }
  }

  // Fallback at smallest readable size: clamp line count safely so text never collides with closing
  if (best && best.totalHeight > maxHeightPt) {
    const fittedLines: WrappedLine[] = [];
    let usedHeight = 0;
    for (let i = 0; i < best.lines.length; i += 1) {
      const line = best.lines[i];
      const nextStep =
        best.lineHeight + (line.isParagraphEnd ? best.paragraphGap : 0);
      if (usedHeight + best.lineHeight > maxHeightPt) {
        if (fittedLines.length > 0) {
          const last = fittedLines[fittedLines.length - 1];
          last.text = `${last.text.replace(/[.,;:\s]+$/, '')}…`;
        }
        break;
      }
      fittedLines.push({ ...line });
      usedHeight += nextStep;
    }
    return {
      ...best,
      lines: fittedLines,
      totalHeight: usedHeight,
    };
  }

  return (
    best ?? {
      fontSize: 14,
      lineHeight: 23.2,
      paragraphGap: 9.1,
      lines: [],
      totalHeight: 0,
    }
  );
}
