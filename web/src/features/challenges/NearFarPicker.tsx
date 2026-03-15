// web/src/features/challenges/NearFarPicker.tsx
import React, { useMemo, useState } from 'react';

type NearFar = 'near' | 'far';

type Props = {
  /** Libellé du bouton random pur */
  labelRandom?: string;
  /** Libellé du bouton seeded */
  labelSeeded?: string;
  /** Graine pour le tirage déterministe (pseudo, userId...) */
  seed?: string | null;
  /** Valeur initiale affichée */
  initial?: NearFar | null;
  /** Callback sur chaque tirage */
  onPick?: (value: NearFar, source: 'random' | 'seeded') => void;
  /** Désactivation globale */
  disabled?: boolean;
  className?: string;
};

/** Hash DJB2 simple pour un tirage déterministe 'near'|'far' à partir d'une string */
function hashDjb2(str: string): number {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h) + str.charCodeAt(i); // h*33 + c
    h |= 0; // clamp 32-bit
  }
  return h >>> 0; // unsigned
}

/** À partir d'une graine, retourne 'near' ou 'far' de manière déterministe */
function pickFromSeed(seed: string): NearFar {
  const h = hashDjb2(seed);
  return (h & 1) === 0 ? 'near' : 'far';
}

export default function NearFarPicker({
  labelRandom = 'Tirer distance',
  labelSeeded = 'Selon pseudo',
  seed = null,
  initial = null,
  onPick,
  disabled = false,
  className,
}: Props): JSX.Element {
  const [value, setValue] = useState<NearFar | null>(initial);

  const chipStyle = useMemo<React.CSSProperties>(() => {
    if (!value) return { display: 'inline-block', minWidth: 60, color: '#777' };
    const color = value === 'near' ? '#0b5' : '#06c';
    return {
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: 12,
      color,
      border: `1px solid ${color}`,
      background: value === 'near' ? 'rgba(0,187,85,0.08)' : 'rgba(0,102,204,0.08)',
      minWidth: 60,
      textAlign: 'center',
    };
  }, [value]);

  const onRandom = () => {
    const v: NearFar = Math.random() < 0.5 ? 'near' : 'far';
    setValue(v);
    onPick?.(v, 'random');
  };

  const onSeeded = () => {
    const seedStr = (seed ?? '').trim();
    if (!seedStr) {
      // Si pas de graine, fallback sur random pour éviter un clic "inutile"
      onRandom();
      return;
    }
    const v = pickFromSeed(seedStr);
    setValue(v);
    onPick?.(v, 'seeded');
  };

  return (
    <div className={className} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      <button onClick={onRandom} disabled={disabled}>{labelRandom}</button>
      <button onClick={onSeeded} disabled={disabled}>{labelSeeded}</button>
      <span style={{ color: '#777' }}>→</span>
      <span style={chipStyle}>{value ?? '—'}</span>
      {seed ? <small style={{ color: '#999' }}>(seed: {seed})</small> : null}
    </div>
  );
}
``