import { MusicLogo } from "../Logo";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { useShallow } from "zustand/shallow";
import { Images } from "../Image";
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
  if (isPlaying && cover_art_url && !active) {
    return (
      <span className="flex items-center size-10 justify-center rounded-full bg-[#FFF]/6 backdrop-blur-xs shadow-[0_0px_9px_rgba(0,0,0,0.6)] animate-record-spin">
        <Images
          src={cover_art_url}
          alt=""
          className="w-full h-full object-coverm overflow-hidden rounded-full"
          opacityDuration={false}
        />
      </span>
    );
  }
  return (
    <span className="flex items-center justify-center  rounded-[8px] bg-[#FFF]/6 backdrop-blur-xs">
      <MusicLogo
        size={40}
        playing={isPlaying}
        fillColor={active ? "var(--app-theme-color)" : "#FFF"}
        backgroundColor="transparent"
      />
    </span>
  );
}
