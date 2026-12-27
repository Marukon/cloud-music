import { useEffect, useState } from "react";
import { Player } from "@/components/Player";
import { MusicList } from "@/components/MusicList";
import { Category } from "@/components/Category";
import { SearchMusic } from "@/components/Search";
import { usePlayerStore } from "@/stores/usePlayerStore";
import type { Song } from "amplitudejs";
import { toast } from "@/utils/toast";
import { MusicLogo } from "@/components/Logo";
import { useShallow } from "zustand/react/shallow";
import "./style.less";
import { BottomTab } from "@/components/ButtonTab";
import { cn } from "@/utils/cn";
import {
  TAB_KEY,
  useBottomTabsStore,
  type TabKeys,
} from "@/stores/useBottomTabsStore";
import { useResponsive } from "ahooks";
import { PlayerTabIcon } from "@/components/PlayerTabIcon";
export function Home() {
  const [categoryName, setCategoryName] = useState<string>("");
  const [musicList, setMusicList] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const { xl } = useResponsive();

  const { activeTab, setActiveTab } = useBottomTabsStore(
    useShallow((state) => {
      return {
        activeTab: state.activeTab,
        setActiveTab: state.setActiveTab,
      };
    }),
  );

  const { addSongs, playSong, isPlaying } = usePlayerStore(
    useShallow((state) => {
      return {
        addSongs: state.addSongs,
        playSong: state.playSong,
        isPlaying: state.isPlaying,
      };
    }),
  );

  const onAddAllToPlaylist = (musicList: Song[]) => {
    const addibleSongsCount = addSongs(musicList);
    toast.success({
      description: `${addibleSongsCount}首歌曲已添加到播放列表`,
    });
  };
  const handleSearchComplete = (list: Song[]) => {
    setLoading(false);
    setMusicList(list);
  };

  const handlePlayMusic = (music: Song) => {
    playSong(music);
  };
  const handleSearchStart = () => {
    setLoading(true);
    setActiveTab(TAB_KEY.musicList);
  };

  const handleSelectCategory = (categoryName: string) => {
    setCategoryName(categoryName);
    setActiveTab(TAB_KEY.musicList);
  };

  const handleLogoClick = () => {
    toast.success({
      description: `欢迎光临云音乐~`,
    });
    window.open("https://github.com/kian-ruan/cloud-music", "_blank");
  };

  const handleChangeTab = (tab: TabKeys) => {
    setActiveTab(tab);
  };

  useEffect(() => {
    if (xl) {
      setActiveTab(TAB_KEY.musicList);
    }
  }, [xl]);
  return (
    <div className="main-container flex flex-col gap-4 bg-[#FFF]/16 backdrop-blur-xs relative">
      {activeTab === TAB_KEY.musicList && (
        <div className="nav-container gap-2">
          <div
            className="logo flex items-center gap-0 shrink-0 flex-nowrap cursor-pointer -ml-1"
            onClick={handleLogoClick}
          >
            <span className="cursor-pointer">
              <MusicLogo
                size={32}
                playing={isPlaying}
                fillColor="var(--app-theme-color)"
                backgroundColor="transparent"
              />
            </span>
            <span>云音乐</span>
          </div>
          <SearchMusic
            keyword={categoryName}
            onSearchComplete={handleSearchComplete}
            onSearchStart={handleSearchStart}
          />
        </div>
      )}
      <div className="flex gap-4 h-[calc(100%-48px)] content-container  w-full">
        <div
          className={cn(
            "content-section w-[330px] shrink-0",
            activeTab === TAB_KEY.discover ? "flex!" : "hidden",
          )}
        >
          <Category
            onSelectCategory={handleSelectCategory}
            onSearchComplete={handleSearchComplete}
            onSearchStart={handleSearchStart}
          />
        </div>
        <div
          className={cn(
            "playlist-section relative w-[330px] shrink-0",
            activeTab === TAB_KEY.musicList ? "flex!" : "hidden",
          )}
        >
          <MusicList
            musicList={musicList}
            loading={loading}
            onPlayMusic={handlePlayMusic}
            onAddAllToPlaylist={onAddAllToPlaylist}
          />
        </div>
        <div
          className={cn(
            `player-section min-w-[360px] flex-1 pt-2`,
            activeTab === TAB_KEY.player ? "flex!" : "hidden",
          )}
        >
          <Player />
        </div>
      </div>
      <BottomTab
        className="foot-tabs"
        value={activeTab}
        onChange={handleChangeTab}
        customPlayerIcon={({ active }) => <PlayerTabIcon active={active} />}
      />
    </div>
  );
}
