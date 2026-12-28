import React, { useMemo } from 'react';
import type {
  EmblemId,
  HostTier,
  PaperConfig,
  ThemeId,
  ThemeOption,
} from '../types/print';
import {
  generateAirmailBorderDashes,
  generateDiagonalStripes,
  generateRotatedRectPoints,
  generateWaxSealPath,
  layoutLetterBody,
} from '../utils/letterLayout';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Clean monochrome frame with classic serif typography',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#18181B]', 'bg-[#71717A]'],
  },
  {
    id: 'rose-stripe',
    name: 'Rose Stripe',
    description: 'Diagonal rose-cream stripes with warm parchment & crimson ink',
    isPro: true,
    swatchClasses: ['bg-[#C94D63]', 'bg-[#EFE0C6]', 'bg-[#8C1D35]'],
  },
  {
    id: 'victorian-gold',
    name: 'Victorian Gold',
    description: 'Ivory stationery with antique gold double rules & corner flourishes',
    isPro: true,
    swatchClasses: ['bg-[#FCF8F0]', 'bg-[#B48A45]', 'bg-[#4A2525]'],
  },
  {
    id: 'vintage-airmail',
    name: 'Vintage Airmail',
    description: 'Heritage crimson & navy diagonal airmail border on cotton paper',
    isPro: true,
    swatchClasses: ['bg-[#B83B43]', 'bg-[#26456A]', 'bg-[#FAF7F0]'],
  },
];

export const EMBLEM_OPTIONS: { id: EmblemId; label: string }[] = [
  { id: 'heart', label: 'Heart' },
  { id: 'rose', label: 'Rose' },
  { id: 'wax-seal', label: 'Wax Seal' },
  { id: 'none', label: 'None' },
];

interface LetterThemePalette {
  pageFill: string;
  sheetFill: string;
  underSheetFill: string | null;
  underSheetStroke: string | null;
  frameStroke: string;
  innerFrameStroke: string | null;
  accentColor: string;
  secondaryAccent: string;
  headingFill: string;
  bodyFill: string;
  dateFill: string;
  ruleStroke: string;
  emblemFill: string;
  emblemOutlineOnly: boolean;
  displayFont: string;
  bodyFont: string;
}

const THEME_PALETTES: Record<ThemeId, LetterThemePalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    sheetFill: '#FFFFFF',
    underSheetFill: null,
    underSheetStroke: null,
    frameStroke: '#222222',
    innerFrameStroke: null,
    accentColor: '#111111',
    secondaryAccent: '#666666',
    headingFill: '#111111',
    bodyFill: '#1F1F1F',
    dateFill: '#555555',
    ruleStroke: '#D4D4D4',
    emblemFill: '#1F1F1F',
    emblemOutlineOnly: true,
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
  },
  'rose-stripe': {
    pageFill: '#F4E6CE',
    sheetFill: '#EEDCC0',
    underSheetFill: '#DFC9A6',
    underSheetStroke: '#C8B08B',
    frameStroke: '#D3BB96',
    innerFrameStroke: null,
    accentColor: '#C94D63',
    secondaryAccent: '#B52444',
    headingFill: '#8B1A33',
    bodyFill: '#8A1E36',
    dateFill: '#9A384B',
    ruleStroke: '#D4BA96',
    emblemFill: '#B82545',
    emblemOutlineOnly: false,
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
  },
  'victorian-gold': {
    pageFill: '#FCF8F0',
    sheetFill: '#FCF8F0',
    underSheetFill: null,
    underSheetStroke: null,
    frameStroke: '#B48A45',
    innerFrameStroke: '#C9A462',
    accentColor: '#B48A45',
    secondaryAccent: '#7C2D3B',
    headingFill: '#4A2027',
    bodyFill: '#3D2723',
    dateFill: '#8C6B3B',
    ruleStroke: '#E2D3B5',
    emblemFill: '#8C2D3C',
    emblemOutlineOnly: false,
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
  },
  'vintage-airmail': {
    pageFill: '#FAF7F0',
    sheetFill: '#FAF7F0',
    underSheetFill: null,
    underSheetStroke: null,
    frameStroke: '#26456A',
    innerFrameStroke: '#C9D2DC',
    accentColor: '#B83B43',
    secondaryAccent: '#26456A',
    headingFill: '#1D3350',
    bodyFill: '#24364D',
    dateFill: '#566A82',
    ruleStroke: '#D3DBE4',
    emblemFill: '#B83B43',
    emblemOutlineOnly: false,
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
  },
};

export interface LoveLetterCanvasProps {
  date: string;
  greeting: string;
  body: string;
  closing: string;
  signature: string;
  emblem: EmblemId;
  showLines: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

function CornerEmblem({
  emblem,
  cx,
  cy,
  fill,
  stroke,
  outlineOnly,
  sheetFill,
}: {
  emblem: EmblemId;
  cx: number;
  cy: number;
  fill: string;
  stroke: string;
  outlineOnly: boolean;
  sheetFill: string;
}) {
  const waxSealPath = useMemo(() => generateWaxSealPath(21, 16, 1.9), []);

  if (emblem === 'none') {
    return null;
  }

  if (emblem === 'heart') {
    // Organic slightly tilted classic love-letter heart matching the reference composition
    return (
      <g transform={`translate(${cx} ${cy}) rotate(-7)`}>
        <path
          d="M 0 19 C -3 15 -22 3 -22 -9 C -22 -17.5 -15.5 -23 -8.5 -23 C -3.8 -23 -0.8 -20 0 -17.2 C 0.8 -20 3.8 -23 8.5 -23 C 15.5 -23 22 -17.5 22 -9 C 22 3 3 15 0 19 Z"
          fill={outlineOnly ? 'none' : fill}
          stroke={outlineOnly ? stroke : 'none'}
          strokeWidth={outlineOnly ? 1.6 : 0}
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (emblem === 'rose') {
    // Pure vector stylized botanical rose blossom + curved stem & leaves
    return (
      <g transform={`translate(${cx} ${cy})`}>
        {/* Stem */}
        <path
          d="M 0 -2 C -1 8 -3 16 -7 24"
          fill="none"
          stroke={fill}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        {/* Left & right leaves */}
        <path
          d="M -2 12 C -11 10 -15 6 -16 3 C -10 3 -5 6 -2 12 Z"
          fill={outlineOnly ? 'none' : fill}
          stroke={fill}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
        <path
          d="M -4 17 C 4 15 10 12 12 9 C 6 9 0 12 -4 17 Z"
          fill={outlineOnly ? 'none' : fill}
          stroke={fill}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
        {/* Rose outer calyx & petals */}
        <path
          d="M 0 -2 C -10 -2 -14 -10 -12 -18 C -8 -16 -5 -18 0 -22 C 5 -18 8 -16 12 -18 C 14 -10 10 -2 0 -2 Z"
          fill={outlineOnly ? sheetFill : fill}
          stroke={fill}
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
        {/* Inner spiral petal detail */}
        <path
          d="M -5 -13 C -4 -17 4 -17 5 -13 C 6 -9 -1 -7 -4 -10 C -6 -12 -2 -14 1 -12"
          fill="none"
          stroke={outlineOnly ? fill : sheetFill}
          strokeWidth={1.3}
          strokeLinecap="round"
        />
      </g>
    );
  }

  // Wax Seal emblem
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <path
        d={waxSealPath}
        fill={outlineOnly ? 'none' : fill}
        stroke={fill}
        strokeWidth={outlineOnly ? 1.5 : 0.8}
        strokeLinejoin="round"
      />
      <circle
        cx={0}
        cy={0}
        r={15.2}
        fill="none"
        stroke={outlineOnly ? fill : sheetFill}
        strokeWidth={1}
        strokeOpacity={outlineOnly ? 0.85 : 0.78}
      />
      <path
        d="M 0 6.5 C -1.2 5 -7.8 0.8 -7.8 -3.4 C -7.8 -6.4 -5.4 -8.2 -3 -8.2 C -1.3 -8.2 -0.3 -7.1 0 -6.1 C 0.3 -7.1 1.3 -8.2 3 -8.2 C 5.4 -8.2 7.8 -6.4 7.8 -3.4 C 7.8 0.8 1.2 5 0 6.5 Z"
        fill={outlineOnly ? 'none' : sheetFill}
        stroke={outlineOnly ? fill : 'none'}
        strokeWidth={outlineOnly ? 1.15 : 0}
        strokeLinejoin="round"
      />
    </g>
  );
}

function VictorianCornerOrnament({
  x,
  y,
  scaleX,
  scaleY,
  stroke,
}: {
  x: number;
  y: number;
  scaleX: 1 | -1;
  scaleY: 1 | -1;
  stroke: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scaleX} ${scaleY})`}>
      <path
        d="M 0 22 L 0 0 L 22 0"
        fill="none"
        stroke={stroke}
        strokeWidth={1.4}
        strokeLinecap="square"
      />
      <path
        d="M 6 16 L 6 6 L 16 6"
        fill="none"
        stroke={stroke}
        strokeWidth={0.75}
      />
      <polygon
        points="6,0 9.5,3.5 6,7 2.5,3.5"
        fill={stroke}
        transform="translate(10 10) scale(0.55)"
      />
    </g>
  );
}

export function LoveLetterCanvas({
  date,
  greeting,
  body,
  closing,
  signature,
  emblem,
  showLines,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: LoveLetterCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const centerX = widthPt / 2;

  // Inner letter sheet boundaries
  const isRoseStripe = themeId === 'rose-stripe';
  const isVictorian = themeId === 'victorian-gold';
  const isAirmail = themeId === 'vintage-airmail';

  // For Rose Stripe, parchment sheet sits prominently inside the striped frame (matching the reference photo)
  const sheetMarginX = isRoseStripe ? 38 : marginPt;
  const sheetMarginY = isRoseStripe ? 38 : marginPt;
  const sheetX = sheetMarginX;
  const sheetY = sheetMarginY;
  const sheetW = widthPt - sheetMarginX * 2;
  const sheetH = heightPt - sheetMarginY * 2;

  // Inner text measure with generous vintage stationery margins
  const textPadX = isRoseStripe ? 54 : isAirmail ? 56 : 52;
  const textX = sheetX + textPadX;
  const textW = sheetW - textPadX * 2;
  const textRightX = textX + textW;

  const trimmedDate = date.trim();
  const trimmedGreeting = greeting.trim();
  const trimmedBody = body.trim();
  const trimmedClosing = closing.trim();
  const trimmedSignature = signature.trim();

  // Vertical layout anchors
  const dateY = sheetY + (isAirmail ? 58 : 54);
  const greetingY = trimmedDate ? dateY + 42 : sheetY + (isRoseStripe ? 84 : 82);
  const bodyStartY = trimmedGreeting ? greetingY + 46 : sheetY + 86;

  // Footer & closing anchors (keep clean spacing from bottom edge and optional watermark)
  const watermarkY = sheetY + sheetH - 14;
  const signatureY = sheetY + sheetH - (showFreeWatermark ? 54 : 52);
  const closingY =
    trimmedSignature || showLines ? signatureY - 36 : signatureY;
  const emblemCx = textRightX - 24;
  const emblemCy = signatureY - 12;

  const bodyEndLimitY =
    (trimmedClosing || trimmedSignature ? closingY - 34 : signatureY - 14);
  const availableBodyH = Math.max(160, bodyEndLimitY - bodyStartY);

  // Precompute analytic theme geometries (memoized on paper size)
  const roseStripes = useMemo(
    () =>
      isRoseStripe
        ? generateDiagonalStripes(0, 0, widthPt, heightPt, 24, 56, 8)
        : [],
    [isRoseStripe, widthPt, heightPt]
  );

  const roseUnderSheetPoints = useMemo(
    () =>
      isRoseStripe
        ? generateRotatedRectPoints(sheetX + 3, sheetY + 5, sheetW, sheetH, -1.15)
        : '',
    [isRoseStripe, sheetX, sheetY, sheetW, sheetH]
  );

  const roseMainSheetPoints = useMemo(
    () =>
      isRoseStripe
        ? generateRotatedRectPoints(sheetX, sheetY, sheetW, sheetH, -0.45)
        : '',
    [isRoseStripe, sheetX, sheetY, sheetW, sheetH]
  );

  const roseInnerRulePoints = useMemo(
    () =>
      isRoseStripe
        ? generateRotatedRectPoints(
            sheetX + 10,
            sheetY + 10,
            sheetW - 20,
            sheetH - 20,
            -0.45
          )
        : '',
    [isRoseStripe, sheetX, sheetY, sheetW, sheetH]
  );

  const airmailDashes = useMemo(
    () =>
      isAirmail
        ? generateAirmailBorderDashes(
            marginPt,
            marginPt,
            widthPt - marginPt * 2,
            heightPt - marginPt * 2,
            10
          )
        : [],
    [isAirmail, marginPt, widthPt, heightPt]
  );

  // Wrap and auto-fit body text
  const fittedBody = useMemo(
    () => layoutLetterBody(trimmedBody, textW, availableBodyH),
    [trimmedBody, textW, availableBodyH]
  );

  // Compute y positions for each wrapped body line
  const renderedBodyLines = useMemo(() => {
    const items: { text: string; y: number }[] = [];
    let cursorY = bodyStartY;
    for (const line of fittedBody.lines) {
      items.push({ text: line.text, y: cursorY });
      cursorY +=
        fittedBody.lineHeight +
        (line.isParagraphEnd ? fittedBody.paragraphGap : 0);
    }
    return { items, nextY: cursorY };
  }, [fittedBody, bodyStartY]);

  // Compute horizontal writing lines when handwriting mode is enabled
  const writingRuleYs = useMemo(() => {
    if (!showLines) {
      return [];
    }

    const ys: number[] = [];
    if (renderedBodyLines.items.length > 0) {
      // Align a writing rule cleanly beneath each typed line
      for (const item of renderedBodyLines.items) {
        ys.push(Number((item.y + 5).toFixed(2)));
      }
      // Continue evenly spaced blank lines to the bottom of the body zone
      const step = Math.max(24, fittedBody.lineHeight);
      let cursor = renderedBodyLines.nextY + 5;
      while (cursor <= bodyEndLimitY) {
        ys.push(Number(cursor.toFixed(2)));
        cursor += step;
      }
    } else {
      // Blank stationery mode: generous, even handwriting lines across the full body zone
      const step = 28;
      let cursor = bodyStartY + 4;
      while (cursor <= bodyEndLimitY) {
        ys.push(Number(cursor.toFixed(2)));
        cursor += step;
      }
    }
    return ys;
  }, [
    showLines,
    renderedBodyLines,
    fittedBody.lineHeight,
    bodyStartY,
    bodyEndLimitY,
  ]);

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const ariaTitle = trimmedGreeting
    ? `Vintage Love Letter — ${trimmedGreeting}`
    : 'Vintage Love Letter';

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={ariaTitle}
      >
        {/* 1. Full-bleed flat background */}
        <rect
          x={0}
          y={0}
          width={widthPt}
          height={heightPt}
          fill={palette.pageFill}
        />

        {/* 2. Theme-specific stationery borders & paper layers */}
        {isRoseStripe ? (
          <g>
            {/* Diagonal rose-pink stripes clipped analytically to page bounds */}
            {roseStripes.map((pts, idx) => (
              <polygon key={idx} points={pts} fill={palette.accentColor} />
            ))}

            {/* Layered under-sheet evoking stacked vintage parchment without raster filters */}
            <polygon
              points={roseUnderSheetPoints}
              fill={palette.underSheetFill ?? '#DFC9A6'}
              stroke={palette.underSheetStroke ?? '#C8B08B'}
              strokeWidth={0.8}
            />

            {/* Main warm parchment letter card */}
            <polygon
              points={roseMainSheetPoints}
              fill={palette.sheetFill}
              stroke={palette.frameStroke}
              strokeWidth={0.9}
            />

            {/* Subtle warm inner deckle hairline aligned to parchment edge */}
            <polygon
              points={roseInnerRulePoints}
              fill="none"
              stroke="#DEC6A2"
              strokeWidth={0.6}
            />
          </g>
        ) : null}

        {themeId === 'ink-saver' ? (
          <g>
            <rect
              x={sheetX}
              y={sheetY}
              width={sheetW}
              height={sheetH}
              fill="none"
              stroke={palette.frameStroke}
              strokeWidth={0.9}
            />
          </g>
        ) : null}

        {isVictorian ? (
          <g>
            {/* Outer antique gold rule */}
            <rect
              x={sheetX}
              y={sheetY}
              width={sheetW}
              height={sheetH}
              fill="none"
              stroke={palette.frameStroke}
              strokeWidth={1.5}
            />
            {/* Inner fine gold rule */}
            <rect
              x={sheetX + 6}
              y={sheetY + 6}
              width={sheetW - 12}
              height={sheetH - 12}
              fill="none"
              stroke={palette.innerFrameStroke ?? '#C9A462'}
              strokeWidth={0.65}
            />
            {/* Restrained geometric corner ornaments */}
            <VictorianCornerOrnament
              x={sheetX + 13}
              y={sheetY + 13}
              scaleX={1}
              scaleY={1}
              stroke={palette.frameStroke}
            />
            <VictorianCornerOrnament
              x={sheetX + sheetW - 13}
              y={sheetY + 13}
              scaleX={-1}
              scaleY={1}
              stroke={palette.frameStroke}
            />
            <VictorianCornerOrnament
              x={sheetX + 13}
              y={sheetY + sheetH - 13}
              scaleX={1}
              scaleY={-1}
              stroke={palette.frameStroke}
            />
            <VictorianCornerOrnament
              x={sheetX + sheetW - 13}
              y={sheetY + sheetH - 13}
              scaleX={-1}
              scaleY={-1}
              stroke={palette.frameStroke}
            />
          </g>
        ) : null}

        {isAirmail ? (
          <g>
            {/* Classic crimson & navy diagonal airmail perimeter dashes */}
            {airmailDashes.map((dash, idx) => (
              <polygon
                key={idx}
                points={dash.points}
                fill={
                  dash.colorIndex === 0
                    ? palette.accentColor
                    : palette.secondaryAccent
                }
              />
            ))}
            {/* Clean interior correspondence frame */}
            <rect
              x={marginPt + 15}
              y={marginPt + 15}
              width={widthPt - (marginPt + 15) * 2}
              height={heightPt - (marginPt + 15) * 2}
              fill="none"
              stroke={palette.frameStroke}
              strokeWidth={0.75}
            />
            {/* Minimalist Par Avion micro-caption along top inner frame */}
            <text
              x={textRightX}
              y={marginPt + 32}
              fill={palette.secondaryAccent}
              fontFamily='"Courier", monospace'
              fontSize={7.5}
              fontWeight={700}
              letterSpacing={1.8}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              PAR AVION · VIA AIR MAIL
            </text>
          </g>
        ) : null}

        {/* 3. Optional Date Line */}
        {trimmedDate ? (
          <text
            x={isVictorian ? centerX : textRightX}
            y={dateY}
            fill={palette.dateFill}
            fontFamily={palette.bodyFont}
            fontSize={11}
            fontStyle="italic"
            fontWeight={400}
            textAnchor={isVictorian ? 'middle' : 'end'}
            dominantBaseline="alphabetic"
          >
            {trimmedDate}
          </text>
        ) : null}

        {/* 4. Salutation / Greeting */}
        {trimmedGreeting ? (
          <text
            x={textX}
            y={greetingY}
            fill={palette.headingFill}
            fontFamily={palette.displayFont}
            fontSize={22}
            fontWeight={700}
            fontStyle="italic"
            dominantBaseline="alphabetic"
          >
            {trimmedGreeting}
          </text>
        ) : null}

        {/* 5. Optional Handwriting Ruled Lines */}
        {writingRuleYs.map((ruleY, idx) => (
          <line
            key={idx}
            x1={textX}
            y1={ruleY}
            x2={textRightX}
            y2={ruleY}
            stroke={palette.ruleStroke}
            strokeWidth={0.75}
          />
        ))}

        {/* 6. Letter Body Paragraphs */}
        {renderedBodyLines.items.map((line, idx) => (
          <text
            key={idx}
            x={textX}
            y={line.y}
            fill={palette.bodyFill}
            fontFamily={palette.bodyFont}
            fontSize={fittedBody.fontSize}
            fontWeight={400}
            dominantBaseline="alphabetic"
          >
            {line.text}
          </text>
        ))}

        {/* 7. Closing Phrase */}
        {trimmedClosing ? (
          <text
            x={textX}
            y={closingY}
            fill={palette.bodyFill}
            fontFamily={palette.bodyFont}
            fontSize={15}
            fontWeight={400}
            fontStyle={isVictorian ? 'italic' : 'normal'}
            dominantBaseline="alphabetic"
          >
            {trimmedClosing}
          </text>
        ) : null}

        {/* 8. Signature */}
        {trimmedSignature ? (
          <text
            x={textX}
            y={signatureY}
            fill={palette.headingFill}
            fontFamily={palette.displayFont}
            fontSize={22}
            fontWeight={700}
            fontStyle="italic"
            dominantBaseline="alphabetic"
          >
            {trimmedSignature}
          </text>
        ) : null}

        {/* 9. Bottom-Right Pure-Vector Corner Emblem */}
        <CornerEmblem
          emblem={emblem}
          cx={emblemCx}
          cy={emblemCy}
          fill={palette.emblemFill}
          stroke={palette.emblemFill}
          outlineOnly={palette.emblemOutlineOnly}
          sheetFill={palette.sheetFill}
        />

        {/* 10. Conditional Footer Watermark (Free tier + Ink Saver theme ONLY) */}
        {showFreeWatermark ? (
          <text
            x={centerX}
            y={watermarkY}
            fill="#94A3B8"
            fontFamily='"Helvetica", Arial, sans-serif'
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
