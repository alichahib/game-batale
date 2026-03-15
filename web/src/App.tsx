// web/src/App.tsx
import React, { useState } from 'react';
import type { AiSuggest, Game } from './api/dto';
import UserBar from './features/users/UserBar';
import InvitationsPanel from './features/challenges/InvitationsPanel';
import AiSuggestForm from './features/ai/AiSuggestForm';
import GameCreate from './features/games/GameCreate';
import ChallengeCreateAndScore from './features/challenges/ChallengeCreateAndScore';

export default function App(): JSX.Element {
  const [ai, setAi] = useState<AiSuggest | null>(null);
  const [game, setGame] = useState<Game | null>(null);

  return (
    <div style={{ maxWidth: 960, margin: '16px auto', fontFamily: 'Inter, system-ui, Arial' }}>
      <h1>Phygital POC — CRA</h1>

      <UserBar />
      <InvitationsPanel />

      <AiSuggestForm onSuggest={(s) => { setAi(s); setGame(null); }} />
      <GameCreate ai={ai} onCreated={(g) => setGame(g)} />
      <ChallengeCreateAndScore game={game} />
    </div>
  );
}