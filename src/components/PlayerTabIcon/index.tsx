import { MusicLogo } from "../Logo";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { useShallow } from "zustand/shallow";
import { Images } from "../Image";
import { useMemo } from "react";
import { buildMusicCoverUrl } from "@/utils";
export function PlayerTabIcon({ active }: { active: boolean }) {
  const { isPlaying, playingSong } = usePlayerStore(
    useShallow((state) => {
      return {
        isPlaying: state.isPlaying,
        playingSong: state.playingSong,
      };
    }),
  );
  const { cover_art_url } = playingSong ?? {};
  const coverUrl = useMemo(() => {
    if (cover_art_url) {
      return buildMusicCoverUrl({
        baseUrl: cover_art_url,
        params: {
          size: 300,
        },
      });
    }
    return "";
  }, [cover_art_url]);

  if (isPlaying && coverUrl && !active) {
    return (
      <span className="flex items-center size-10 justify-center rounded-full bg-[#FFF]/6 backdrop-blur-xs shadow-[0_0px_9px_rgba(0,0,0,0.6)]">
        <Images
          src={coverUrl}
          alt=""
          className="w-full h-full object-coverm overflow-hidden rounded-full"
          opacityDuration={false}
        />
      </span>
    );
  }
  return (
    <span className="flex items-center justify-center  rounded-[8px] bg-[#FFF]/10 backdrop-blur-xs">
      <MusicLogo
        size={40}
        fillColor={active ? "var(--app-theme-color)" : "#FFF"}
        backgroundColor="transparent"
      />
    </span>
  );
}
