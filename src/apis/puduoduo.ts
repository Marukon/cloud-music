import { musicToSong } from "@/utils";
import { getJson } from "./core";
import type {
  GetMusicLyricsRequest,
  GetMusicLyricsResponse,
  GetMusicUrlRequest,
  GetMusicUrlResponse,
  GetPlaylistRequest,
  SearchMusicRequest,
  SearchMusicResponse,
} from "./types";
import type { Song } from "amplitudejs";

const API_BASE_URL = "https://puduoduo.top";

// 搜素列表
export function searchMusicByPuduoduo(
  params: Omit<SearchMusicRequest, "resource_scope">,
) {
  return getJson<SearchMusicResponse>("/api.php", {
    baseUrl: API_BASE_URL,
    params: {
      act: "searchmusic",
      limit: 100,
      ...params,
    },
  });
}

// 获取播放url
export function getMusicUrlByPuduoduo(params: GetMusicUrlRequest) {
  return getJson<GetMusicUrlResponse>("/api.php", {
    baseUrl: API_BASE_URL,
    params: {
      act: "musicurl",
      ...params,
    },
  });
}

// 获取网易云榜单列表
export async function getPlaylistByPuduoduo(params: GetPlaylistRequest) {
  const response = await getJson<any>("/api.php", {
    baseUrl: API_BASE_URL,
    params: {
      act: "playlist",
      ...params,
    },
  });
  const { data } = response ?? {};
  const { tracks = [] } = data ?? {};
  return tracks.map(musicToSong) as Song[];
}

export function getMusicLyricsByPuduoduo(data: GetMusicLyricsRequest) {
  return getJson<GetMusicLyricsResponse>("/api.php", {
    baseUrl: API_BASE_URL,
    params: {
      act: "lyric",
      ...data,
    },
  });
}
