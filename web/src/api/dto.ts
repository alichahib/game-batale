// web/src/api/dto.ts
export type Mode = 'simultaneous' | 'turn_based';
export type Category =
  | 'sport' | 'chant' | 'construction' | 'equilibre'
  | 'timing' | 'monopoly_like' | 'morpion' | 'cartes' | 'quiz' | 'autre';

export type RulesDSLv2 = {
  version: 2;
  name: string;
  category: Category;
  tags?: string[];
  mode: Mode;
  winCondition?: string;
  timeLimit_s?: number;
  timing?: { beepEvery_s: number; tolerance_s: number };
  objects: string[];
  setup?: Record<string, any>;
  scoring: { if: string; points: number }[];
  safety: string[];
  proof?: { type: 'video' | 'photo' | 'none'; max_seconds?: number };
  aiExtra?: Record<string, any>;
};

export type AiSuggest = RulesDSLv2;

export type Game = {
  _id: string;
  name: string;
  objects: string[];
  rules: RulesDSLv2;
  status?: 'draft' | 'published';
  category?: Category;
  tags?: string[];
  createdBy?: { type: 'ai' } | { type: 'user'; userId: string };
  aiMeta?: { model?: string; prompt?: string; seed?: string };
};

export type Challenge = {
  id: string;
  gameId: string;
  params: any;
  // Nouveau (MVP règles)
  rulesText?: string;
  rulesSketchDataUrl?: string;

  participants: { userId: string; status: 'invited' | 'ready' | 'done'; score: number }[];
  status: 'pending' | 'active' | 'scored' | 'closed';
  inviteCode?: string;
  minPlayers: number;
  maxPlayers?: number;
  ownerId?: string;
  startedAt?: string;
  endedAt?: string;
};

export type User = {
  _id?: string;
  userId: string;
  displayName: string;
  categories: string[];
  createdAt?: string;
  updatedAt?: string;
};