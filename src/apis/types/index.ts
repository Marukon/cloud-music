import type { MediaResource } from "@/constant";

export type MusicItem = {
  id: number;
  name: string;
  artists: string;
  album: string;
  picUrl: string;
  duration?: number;
};

export type SearchMusicRequest = { word: string; resource_scope?: MediaResource[]; };

export type SearchMusicResponse<T = MusicItem> = {
  songs: T[];
  total?: number;
};

export type GetMusicUrlRequest = {
  id: number;
  quality: string;
  media_resource: string;
};

export type GetMusicUrlResponse = {
  url: string;
  br?: number;
  level?: string;
  size?: number;
  md5?: string;
  id: number;
  lyrics?: string;
};

export type GetPlaylistRequest = {
  id: number;
};

export type GetPlaylistResponse<T = MusicItem> = {
  list: T[];
};


export type GetMusicLyricsRequest = {
  id: number;
};

export type GetMusicLyricsResponse = {
  lyric: string;
};
