import type { Song } from "amplitudejs";
import { mergeArrays, musicToSong } from "../utils";
import { type ApiResponse } from "./core";
import type {
  GetMusicLyricsRequest,
  GetMusicUrlRequest,
  GetPlaylistRequest,
  GetPlaylistResponse,
  SearchMusicRequest,
  SearchMusicResponse,
} from "./types";
import { getMusicUrlByQqmp3, searchMusicByQqmp3 } from "./qqmp3";
import { MEDIAR_ESOURCE } from "@/constant";
import {
  getMusicLyricsByPuduoduo,
  getMusicUrlByPuduoduo,
  getPlaylistByPuduoduo,
  searchMusicByPuduoduo,
} from "./puduoduo";

// 搜素列表
export async function searchMusic(
  data: SearchMusicRequest,
): Promise<ApiResponse<SearchMusicResponse<Song>>> {
  const { resource_scope = [], ...restData } = data;
  const [wangyiyunResult, qqmp3Result] = await Promise.allSettled([
    searchMusicByPuduoduo(restData).then((res) => {
      return res.data.songs.map(musicToSong);
    }),
    resource_scope.includes(MEDIAR_ESOURCE.QQMP3) &&
      searchMusicByQqmp3(data).then((res) => {
        return res.data.songs;
      }),
  ]);

  let arr1: Song[] = [];
  let arr2: Song[] = [];
  if (wangyiyunResult.status === "fulfilled") {
    arr1 = wangyiyunResult.value;
  }
  if (qqmp3Result.status === "fulfilled") {
    arr2 = qqmp3Result.value || [];
  }
  const allSongs = mergeArrays(arr1, arr2);

  const response: ApiResponse<SearchMusicResponse<Song>> = {
    code: 200,
    data: {
      songs: allSongs,
    },
  };
  return response;
}

// 获取播放url
export function getMusicUrl(data: GetMusicUrlRequest) {
  const { media_resource } = data;
  if (media_resource === MEDIAR_ESOURCE.QQMP3) {
    return getMusicUrlByQqmp3(data);
  }
  return getMusicUrlByPuduoduo(data);
}

// 获取榜单列表
export async function getPlaylist(
  data: GetPlaylistRequest,
): Promise<ApiResponse<GetPlaylistResponse<Song>>> {
  const songs = await getPlaylistByPuduoduo(data);
  const response = {
    code: 200,
    data: {
      list: songs,
    },
  };
  return response;
}

export function getMusicLyrics(data: GetMusicLyricsRequest) {
  return getMusicLyricsByPuduoduo(data);
}
