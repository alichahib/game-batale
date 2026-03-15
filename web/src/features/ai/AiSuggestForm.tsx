// web/src/features/ai/AiSuggestForm.tsx
import React, { useState } from 'react';
import { useAiSuggest } from '../../hooks/useAiSuggest';
import type { AiSuggest, Category } from '../../api/dto';

// Catégories supportées par /ai/suggest
const CATEGORIES: Category[] = [
  'timing',
  'morpion',
  'quiz',
  'sport',
  'construction',
  'chant',
  'autre',
];

type Props = {
  onSuggest: (s: AiSuggest | null) => void;
  className?: string;
  defaultObjects?: string;
  defaultContext?: string;
  defaultCategory?: Category;
};

export default function AiSuggestForm({
  onSuggest,
  className,
  defaultObjects = 'papier,poubelle',
  defaultContext = 'salon',
  defaultCategory = 'timing',
}: Props): JSX.Element {
  // États contrôlés
  const [objects, setObjects] = useState<string>(defaultObjects);
  const [context, setContext] = useState<string>(defaultContext);
  const [category, setCategory] = useState<Category>(defaultCategory);

  // Hook d’appel API
  const { loading, error, data, suggest, reset } = useAiSuggest();

  // Générer la proposition IA (Rules‑DSL v2)
  const submit = async () => {
    const arr = objects
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const s = await suggest(arr, context, category);
    onSuggest(s);
  };

  // Réinitialiser l’UI et notifier le parent
  const clear = () => {
    reset();
    onSuggest(null);
  };

  return (
    <section
      className={className}
      style={{
        border: '1px solid #ddd',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
      }}
    >
      <h2>1) Objets → Proposition IA</h2>

      <div
        style={{
          display: 'flex',
          gap: 8,
          flexWrap: 'wrap',
          alignItems: 'center',
          marginBottom: 8,
        }}
      >
        <input
          style={{ minWidth: 220, flex: 1 }}
          value={objects}
          onChange={(e) => setObjects(e.target.value)}
          placeholder="papier,poubelle"
          aria-label="Objets disponibles"
        />

        <input
          style={{ width: 200 }}
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder="salon/cuisine/extérieur"
          aria-label="Contexte"
        />

        <select
          style={{ width: 180 }}
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          aria-label="Catégorie"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <button onClick={submit} disabled={loading} aria-busy={loading}>
          {loading ? 'Génération…' : 'Générer'}
        </button>

        {data && (
          <button onClick={clear} disabled={loading}>
            Réinitialiser
          </button>
        )}
      </div>

      {error && (
        <p style={{ color: 'crimson', marginTop: 8 }}>
          Erreur: {error}
        </p>
      )}

      {data && (
        <div style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 6 }}>
            <strong>Catégorie :</strong> {data.category} —{' '}
            <strong>Mode :</strong> {data.mode}
            {typeof data.timeLimit_s === 'number' && (
              <>
                {' '}
                — <strong>Durée :</strong> {data.timeLimit_s}s
              </>
            )}
          </div>

          <pre
            style={{
              background: '#f7f7f7',
              padding: 12,
              borderRadius: 6,
              overflow: 'auto',
              maxHeight: 360,
              margin: 0,
            }}
            aria-label="Rules-DSL v2 JSON"
          >
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </section>
  );
}