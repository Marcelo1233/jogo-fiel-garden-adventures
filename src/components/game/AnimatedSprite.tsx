import type { CSSProperties } from 'react';

/** Every frame is a fixed cell anchored at its feet, so poses never resize. */
export default function AnimatedSprite({ url, frame, rows, label, x, y, width, height, flip = false, lift = 0, hue = 0 }: {
  url: string; frame: number; rows: number; label: string; x: number; y: number;
  width: number; height: number; flip?: boolean; lift?: number; hue?: number;
}) {
  const col = frame % 4, row = Math.floor(frame / 4);
  const style: CSSProperties = {
    left: `${x}%`, top: `${y}%`, width: `${width}cqw`, height: `${height}cqw`,
    transform: `translate(-50%, calc(-100% - ${lift}cqw)) scaleX(${flip ? -1 : 1})`,
    filter: hue ? `hue-rotate(${hue}deg)` : undefined,
  };
  return <span role="img" aria-label={label} data-frame={frame} className="pointer-events-none absolute overflow-hidden" style={style}>
    <img src={url} alt="" draggable={false} className="pixelated absolute max-w-none" style={{
      width: '400%', height: `${rows * 100}%`, left: `${-col * 100}%`, top: `${-row * 100}%`,
    }} />
  </span>;
}
