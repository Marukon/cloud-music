import type { Song } from "amplitudejs";
import type { MusicItem } from "../apis/types";

export function musicToSong(music: MusicItem): Song {
  const { album, artists, id, picUrl, name, duration } = music;
  return {
    name,
    artist: artists,
    album,
    url: "",
    cover_art_url: picUrl,
    id,
    duration,
  };
}


export function isMobileDevice() {
  const ua = navigator.userAgent;

  return /Android|iPhone|iPod|Mobile|HarmonyOS|HMOS/i.test(ua)
    || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}