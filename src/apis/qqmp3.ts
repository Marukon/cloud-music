import type { Song } from "amplitudejs";
import { buildUrl, getJson, type ApiResponse } from "./core";
import type { SearchMusicRequest, SearchMusicResponse } from "./types";
import { MediaSource  } from "amplitudejs";

const API_BASE_URL = "https://api.qqmp3.vip";

const proxyBaseUrl = "https://cors.tools";

export async function searchQqmp3Music(
  params: SearchMusicRequest,
): Promise<ApiResponse<SearchMusicResponse<Song>>> {
  const { word } = params;
  const url = buildUrl({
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
      url: url,
    },
  });
  const { code, data = [] } = response;
  console.log('rjq response', response)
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
            mediaSource: MediaSource.QQMP3,
          };
        }) ?? ([] as Song[]),
    },
  };
}
