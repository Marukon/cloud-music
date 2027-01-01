import type { Song } from "amplitudejs";
import { buildUrl, getJson, type ApiResponse } from "./core";
import type {
  GetMusicUrlRequest,
  GetMusicUrlResponse,
  SearchMusicRequest,
  SearchMusicResponse,
} from "./types";
import { MEDIAR_ESOURCE } from "@/constant";
import { parseFileSize } from "@/utils";

const API_BASE_URL = "https://api.qqmp3.vip";

export const proxyBaseUrl = "https://cors.tools";

export async function searchMusicByQqmp3(
  params: SearchMusicRequest,
): Promise<ApiResponse<SearchMusicResponse<Song>>> {
  const { word } = params;
  const proxyUrl = buildUrl({
    path: "/api/songs.php",
    baseUrl: API_BASE_URL,
    params: {
      keyword: word,
      type: "search",
    },
  });
  const response = await getJson<any>("/proxy", {
    baseUrl: proxyBaseUrl,
    params: {
      url: proxyUrl,
    },
  });
  const { code, data = [] } = response;
  if (code !== 200) {
    return Promise.reject(response);
  }
  return {
    ...response,
    data: {
      ...response.data,
      songs:
        data.map((item: any) => {
          const { artist, name, pic, rid } = item;
          return {
            name,
            artist,
            album: "",
            url: "",
            cover_art_url: pic,
            id: rid,
            duration: "",
            media_resource: MEDIAR_ESOURCE.QQMP3,
          };
        }) ?? ([] as Song[]),
    },
  };
}

export async function getMusicUrlByQqmp3(
  params: GetMusicUrlRequest,
): Promise<ApiResponse<GetMusicUrlResponse>> {
  const { id, quality } = params;
  const proxyUrl = buildUrl({
    path: "/api/kw.php",
    baseUrl: API_BASE_URL,
    params: {
      rid: id,
      level: quality,
      type: "json",
      lrc: "true",
    },
  });
  const response = await getJson<any>("/proxy", {
    baseUrl: proxyBaseUrl,
    params: {
      url: proxyUrl,
    },
  });
  const { code, data } = response;
  const { url, lrc, size = "" } = data;
  if (code !== 200) {
    return Promise.reject(response);
  }
  return {
    code,
    data: {
      url,
      lyrics: lrc,
      size: parseFileSize(size),
      id,
    },
  };
}
