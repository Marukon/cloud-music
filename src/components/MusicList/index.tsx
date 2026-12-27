import { usePlayerStore } from "@/stores/usePlayerStore";
import type { Song } from "amplitudejs";
import { ListMusic, ListPlus } from "lucide-react";
import { Loading } from "../Loading";
import {
  VirtualizerMusicList,
  type VirtualizerMusicListRef,
} from "../VirtualizerMusicList";
import { useEffect, useRef } from "react";

type MusicListProps = {
  musicList?: Song[];
  loading?: boolean;
  onPlayMusic: (song: Song) => void;
  onAddAllToPlaylist: (songs: Song[]) => void;
};

export function MusicList(props: MusicListProps) {
  const { musicList = [], loading, onPlayMusic, onAddAllToPlaylist } = props;
  const addNextSong = usePlayerStore((state) => state.addNextSong);

  const virtualizerRef = useRef<VirtualizerMusicListRef>(null);

  useEffect(() => {
    virtualizerRef?.current?.scrollToIndex(0)
  }, [musicList])

  return (
    <div className="flex flex-col h-full">
      <div className="pb-2 flex items-center justify-between">
        <span className="flex">
          <span className="music-list-title flex gap-1 items-center">
            <ListMusic size={20} />
            <span className="">歌曲列表</span>
          </span>
        </span>
        {loading && (
          <div className="flex flex-1 items-center justify-center h-5 relative">
            <Loading />
          </div>
        )}
        {musicList.length > 0 && (
          <span
            className="text-[var(--app-theme-color)] cursor-pointer text-[12px] hover:text-[var(--app-theme-color)]/80 hover:underline"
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
        emptyTitle={loading ? undefined : "搜索框输入关键词或点击分类获取歌曲"}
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
