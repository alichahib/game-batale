// web/src/features/challenges/RulesEditor.tsx
import React, { useEffect, useRef, useState } from 'react';

type Props = {
  rulesText: string;
  onTextChange: (val: string) => void;
  sketchDataUrl: string | null;
  onSketchChange: (dataUrl: string | null) => void;
  width?: number;
  height?: number;
};

export default function RulesEditor({
  rulesText,
  onTextChange,
  sketchDataUrl,
  onSketchChange,
  width = 360,
  height = 220,
}: Props): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    const c = canvasRef.current.getContext('2d');
    if (!c) return;
    setCtx(c);
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.strokeStyle = '#0a66c2';
    if (sketchDataUrl) {
      const img = new Image();
      img.onload = () => {
        c.clearRect(0, 0, width, height);
        c.drawImage(img, 0, 0, width, height);
      };
      img.src = sketchDataUrl;
    } else {
      c.clearRect(0, 0, width, height);
    }
  }, [sketchDataUrl, width, height]);

  const toDataUrl = () => {
    if (!canvasRef.current) return null;
    try { return canvasRef.current.toDataURL('image/png'); } catch { return null; }
  };

  const clearCanvas = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    onSketchChange(null);
  };

  const start = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!ctx) return;
    setDrawing(true);
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };
  const move = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing || !ctx) return;
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };
  const end = () => {
    if (!drawing) return;
    setDrawing(false);
    const url = toDataUrl();
    onSketchChange(url);
  };

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <label style={{ fontWeight: 600 }}>Règles (texte)</label>
      <textarea
        value={rulesText}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder="Décris les règles simplement…"
        style={{ width: '100%', minHeight: 80, resize: 'vertical' }}
      />
      <label style={{ fontWeight: 600 }}>Schéma de la zone de jeu (MVP)</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          style={{ border: '1px solid #ddd', borderRadius: 8, background: '#fff' }}
          onMouseDown={start}
          onMouseMove={move}
          onMouseUp={end}
          onMouseLeave={end}
        />
        <div style={{ display: 'grid', gap: 6 }}>
          <button onClick={clearCanvas}>Effacer</button>
          <button onClick={() => onSketchChange(toDataUrl())}>Sauvegarder</button>
        </div>
      </div>
      <small style={{ color: '#777' }}>
        (MVP) Le croquis est stocké en DataURL. Pour la prod, stocker un fichier sur S3/Blob et garder l’URL.
      </small>
    </div>
  );
}