import type { Song } from "amplitudejs";
import { musicToSong } from "../utils";
import { getJson, type ApiResponse } from "./core";
import type {
  GetMusicLyricsRequest,
  GetMusicLyricsResponse,
  GetMusicUrlRequest,
  GetMusicUrlResponse,
  GetPlaylistRequest,
  GetPlaylistResponse,
  SearchMusicRequest,
  SearchMusicResponse,
} from "./types";

// 搜素列表
export async function searchMusic(data: SearchMusicRequest): Promise<ApiResponse<SearchMusicResponse<Song>>> {
  const response = await getJson<SearchMusicResponse>('/api.php', {
    act: 'searchmusic',
    limit: 100,
    ...data,
  });
  return {
    ...response,
    data: {
      ...response.data,
      songs: response.data?.songs.map(musicToSong) ?? [] as Song[],
    },
  };
}

// 获取播放url
export function getMusicUrl(data: GetMusicUrlRequest) {
  return getJson<GetMusicUrlResponse>("/api.php", {
    act: 'musicurl',
    ...data
  });
}


// 获取网易云榜单列表
export async function getPlaylist(data: GetPlaylistRequest): Promise<ApiResponse<GetPlaylistResponse<Song>>> {
  const response = await getJson<GetPlaylistResponse>("/api.php", {
    act: 'playlist',
    ...data
  });
  const { data: playlistData, ...rest } = response; 
  return {
    ...rest,
    data: {
      ...response.data,
      tracks: playlistData?.tracks.map(musicToSong) ?? [] as Song[],
    },
  };
}

export function getMusicLyrics(data: GetMusicLyricsRequest) {
  return getJson<GetMusicLyricsResponse>("/api.php", {
    act: 'lyric',
    ...data
  });
}
