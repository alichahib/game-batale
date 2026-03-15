// web/src/features/challenges/ChallengeCreateAndScore.tsx
import React, { useEffect, useState } from 'react';
import { api } from '../../api/client';
import type { Challenge, Game } from '../../api/dto';
import NearFarPicker from './NearFarPicker';
import RulesEditor from './RulesEditor';

type Props = { game: Game | null };

export default function ChallengeCreateAndScore({ game }: Props): JSX.Element {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [userId, setUserId] = useState<string>(localStorage.getItem('userId') || 'ali');
  const [displayName, setDisplayName] = useState<string>(localStorage.getItem('displayName') || '');
  const [delta, setDelta] = useState<number>(3);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Tirage near/far mémorisé — affiché et (facultatif) envoyé lors de la création
  const [distanceChoice, setDistanceChoice] = useState<'near' | 'far' | null>(null);

  // Règles (texte + dessin)
  const [rulesText, setRulesText] = useState<string>('');
  const [sketchDataUrl, setSketchDataUrl] = useState<string | null>(null);

  // Invitations (userIds séparés par des virgules)
  const [invitees, setInvitees] = useState<string>('');

  useEffect(() => {
    const id = localStorage.getItem('userId');
    if (id) setUserId(id);
    const dn = localStorage.getItem('displayName') || '';
    setDisplayName(dn);
  }, []);

  const createChallenge = async () => {
    if (!game) return;
    if (!userId) {
      setError('Aucun utilisateur (userId) détecté');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const params: Record<string, unknown> = { distance_m: 3, attempts: 10 };
      if (distanceChoice) params.distanceChoice = distanceChoice;

      const inviteeIds = invitees
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const body = {
        gameId: game._id,
        params,
        rulesText,
        rulesSketchDataUrl: sketchDataUrl || undefined,
        invitees: inviteeIds,
      };

      // Utilise l’endpoint qui sait gérer règles + dessin + invités
      const ch = await api<Challenge>('/challenges/rules', {
        method: 'POST',
        body: JSON.stringify(body),
      });

      setChallenge(ch);
    } catch (e: any) {
      setError(e.message || 'Erreur création défi');
    } finally {
      setLoading(false);
    }
  };

  const postScore = async () => {
    if (!challenge) return;
    if (!userId) {
      setError('Aucun utilisateur (userId) détecté');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const ch = await api<Challenge>(
        `/challenges/${challenge.id}/score/${encodeURIComponent(userId)}`,
        {
          method: 'POST',
          body: JSON.stringify({ delta }),
        }
      );
      setChallenge(ch);
    } catch (e: any) {
      setError(e.message || 'Erreur score');
    } finally {
      setLoading(false);
    }
  };

  const disabledCreate = !game || loading || !userId;
  const disabledScore = !challenge || loading || !userId;

  return (
    <section style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16 }}>
      <h2>3) Défi · Règles · Invitations</h2>

      {error && (
        <div
          style={{
            background: '#ffe8e6',
            border: '1px solid #ffb3ad',
            borderRadius: 6,
            padding: 8,
            marginBottom: 12,
          }}
          role="alert"
        >
          <strong style={{ color: '#b10000' }}>Erreur :</strong> {error}
        </div>
      )}

      {/* Règles (texte + dessin/canvas) */}
      <RulesEditor
        rulesText={rulesText}
        onTextChange={setRulesText}
        sketchDataUrl={sketchDataUrl}
        onSketchChange={setSketchDataUrl}
      />

      {/* Ligne principale : bouton "Défier" + Near/Far + Invités */}
      <div
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          flexWrap: 'wrap',
          marginTop: 12,
          marginBottom: 10,
        }}
      >
        <button onClick={createChallenge} disabled={disabledCreate}>
          {loading && !challenge ? 'Création…' : 'Défier'}
        </button>

        {/* Near/Far collé au bouton "Défier" */}
        <NearFarPicker
          labelRandom="Tirer distance"
          labelSeeded="Selon pseudo"
          seed={displayName || userId}
          onPick={(v) => setDistanceChoice(v)}
        />

        <input
          style={{ width: 320 }}
          placeholder="Invités (userId séparés par des virgules)"
          value={invitees}
          onChange={(e) => setInvitees(e.target.value)}
        />
      </div>

      {/* Saisie userId + pseudo (seed) + delta + score */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <input
          placeholder="userId"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          style={{ width: 200 }}
          aria-label="Votre userId"
        />

        <input
          type="text"
          placeholder="displayName (seed)"
          value={displayName}
          onChange={(e) => {
            setDisplayName(e.target.value);
            localStorage.setItem('displayName', e.target.value);
          }}
          style={{ width: 220 }}
          aria-label="Pseudo (utilisé comme graine)"
          title="Ce pseudo sert de graine pour le tirage 'near|far'"
        />

        <input
          type="number"
          placeholder="delta"
          value={delta}
          onChange={(e) => setDelta(Number(e.target.value || 0))}
          style={{ width: 80 }}
          aria-label="Delta score"
        />

        <button onClick={postScore} disabled={disabledScore}>
          {loading && challenge ? 'Envoi…' : '+ Score'}
        </button>
      </div>

      {/* Détails du challenge */}
      {challenge && (
        <>
          <div style={{ marginBottom: 6 }}>
            <strong>Status :</strong> {challenge.status}
            {challenge.inviteCode && (
              <>
                {' '}
                — <strong>Code :</strong> <code>{challenge.inviteCode}</code>
              </>
            )}
          </div>

          <h3>Challenge</h3>
          <pre
            style={{
              background: '#f7f7f7',
              padding: 8,
              borderRadius: 6,
              overflow: 'auto',
              maxHeight: 360,
              margin: 0,
            }}
            aria-label="Challenge JSON"
          >
            {JSON.stringify(challenge, null, 2)}
          </pre>
        </>
      )}
    </section>
  );
}