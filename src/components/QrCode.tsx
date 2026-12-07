import { useMemo } from 'react';
import { encode } from 'uqr';

type Props = {
  text: string;
  /** Read aloud instead of the picture. */
  label: string;
};

/**
 * A QR code, drawn as one SVG path.
 *
 * Always dark on white, whatever the app's theme: phone cameras read a light
 * code on a dark ground badly, and a white quiet zone around it is part of
 * the standard (D-079).
 */
export function QrCode({ text, label }: Props) {
  const { path, size } = useMemo(() => {
    const qr = encode(text, { ecc: 'M', border: 2 });
    let d = '';
    qr.data.forEach((row, y) =>
      row.forEach((on, x) => {
        if (on) d += `M${x} ${y}h1v1h-1z`;
      }),
    );
    return { path: d, size: qr.size };
  }, [text]);

  return (
    <svg
      className="qr"
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}
