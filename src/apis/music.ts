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
import { searchQqmp3Music } from "./qqmp3";

// 搜素列表
export async function searchMusic(
  data: SearchMusicRequest,
): Promise<ApiResponse<SearchMusicResponse<Song>>> {
  const results = await Promise.allSettled([
    getJson<SearchMusicResponse>("/api.php", {
      params: {
        act: "searchmusic",
        limit: 100,
        ...data,
      },
    }).then((res) => {
      return res.data.songs.map(musicToSong);
    }),
    searchQqmp3Music(data).then((res) => {
      return res.data.songs;
    }),
  ]);
  const response: ApiResponse<SearchMusicResponse<Song>> = {
    code: 200,
    data: {
      songs: [],
    },
  };
  results.forEach((result) => {
    if (result.status === "fulfilled") {
      response.data.songs = response.data.songs.concat(result.value);
      console.log("请求成功:", result.value);
    } else {
      console.log("请求失败:", result.reason);
    }
  });
  return response;
}

// 获取播放url
export function getMusicUrl(data: GetMusicUrlRequest) {
  return getJson<GetMusicUrlResponse>("/api.php", {
    params: {
      act: "musicurl",
      ...data,
    },
  });
}

// 获取网易云榜单列表
export async function getPlaylist(
  data: GetPlaylistRequest,
): Promise<ApiResponse<GetPlaylistResponse<Song>>> {
  const response = await getJson<GetPlaylistResponse>("/api.php", {
    params: {
      act: "playlist",
      ...data,
    },
  });
  const { data: playlistData, ...rest } = response;
  return {
    ...rest,
    data: {
      ...response.data,
      tracks: playlistData?.tracks.map(musicToSong) ?? ([] as Song[]),
    },
  };
}

export function getMusicLyrics(data: GetMusicLyricsRequest) {
  return getJson<GetMusicLyricsResponse>("/api.php", {
    params: {
      act: "lyric",
      ...data,
    },
  });
}
