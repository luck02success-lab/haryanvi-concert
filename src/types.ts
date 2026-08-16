export type AtmosphereTheme = 'pandal-night' | 'mustard-sunset' | 'retro-cassette' | 'dj-laser';
export type AudioPlaybackMode = 'desi-live-orchestra' | 'ahuja-tape-deck' | 'akhada-club-mix';

export interface Track {
  id: string;
  youtubeId?: string;
  audioUrl?: string;
  titleHindi: string;
  titleEnglish: string;
  artist: string;
  singerHindi: string;
  era: string;
  vibe: string;
  coverArt: string;
  lyricsHighlight: string;
  lyricsLines?: string[];
  nostalgiaNote: string;
  duration: string;
  tempoBpm: number;
  rhythmStyle: 'keherwa-fast' | 'dj-banger' | 'raagni-folk' | 'wedding-thappi' | 'sub-bass-swag';
  keyNote: string;
  category?: 'wedding' | 'dj-akhada' | 'classic-ragni' | 'party';
}

export interface NostalgicQuote {
  id: number;
  hindi: string;
  english: string;
  authorOrVibe: string;
  yearContext: string;
  tag: string;
}

export interface SlangPhrase {
  phrase: string;
  hindi: string;
  meaning: string;
  culturalNote: string;
  soundTrigger?: string;
}

export interface MemoryStory {
  id: string;
  title: string;
  titleHindi: string;
  era: string;
  description: string;
  iconName: string;
  nostalgicMemory: string;
  culturalSnippet: string;
}

export interface JamPadButton {
  id: string;
  key: string;
  nameHindi: string;
  nameEnglish: string;
  soundType: 'dholak-bass' | 'dholak-slap' | 'whistle' | 'bass-drop' | 'chimta' | 'tau-cheer' | 'cash-shower';
  color: string;
  glowColor: string;
  description: string;
}
