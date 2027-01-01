import { usePlayerStore } from "@/stores/usePlayerStore";
import type { Song } from "amplitudejs";
import { ListPlus } from "lucide-react";
import { Loading } from "../Loading";
import {
  VirtualizerMusicList,
  type VirtualizerMusicListRef,
} from "../VirtualizerMusicList";
import { useEffect, useRef } from "react";

type MusicListProps = {
  musicList?: Song[];
  loading?: boolean;
  listTitle?: string;
  onPlayMusic: (song: Song) => void;
  onAddAllToPlaylist: (songs: Song[]) => void;
};

export function MusicList(props: MusicListProps) {
  const {
    musicList = [],
    listTitle,
    loading,
    onPlayMusic,
    onAddAllToPlaylist,
  } = props;
  const addNextSong = usePlayerStore((state) => state.addNextSong);

  const virtualizerRef = useRef<VirtualizerMusicListRef>(null);

  useEffect(() => {
    virtualizerRef?.current?.scrollToIndex(0);
  }, [musicList]);

  return (
    <div className="flex flex-col h-full relative">
      {loading && <Loading className="z-10 mt-1.5" />}
      <div className="pb-2 flex items-center justify-between gap-3">
        <span className="flex-1 music-list-title gap-1 items-center whitespace-nowrap overflow-hidden text-ellipsis block">
          歌曲列表{" "}
          <span className="text-[#a99aa1]/[50%]">
            {listTitle ? `- ${listTitle}` : ""}
          </span>
        </span>
        {musicList.length > 0 && (
          <span
            className="text-[var(--app-theme-color)]/[75%] cursor-pointer text-[12px] hover:underline shrink-0"
            onClick={() => onAddAllToPlaylist(musicList)}
          >
            加入播放列表
          </span>
        )}
      </div>

      <VirtualizerMusicList
        ref={virtualizerRef}
        songs={musicList}
        onPlaySong={onPlayMusic}
        emptyTitle={
          loading ? undefined : (
            <div className="flex flex-col items-center justify-center gap-0.5">
              <div>歌曲列表为空</div>
            </div>
          )
        }
        customizeMenuItems={(song, items) => {
          let newItems = [...items];
          newItems.splice(1, 0, {
            key: "next",
            label: "加入播放列表",
            icon: <ListPlus size={15} />,
            onClick: () => addNextSong(song),
          });
          return newItems;
        }}
      />
    </div>
  );
}
