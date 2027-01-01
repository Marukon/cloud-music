import { create } from "zustand";

export const TAB_KEY = {
  discover: "discover",
  player: "player",
  musicList: "musicList",
} as const;

export type TabKeys = (typeof TAB_KEY)[keyof typeof TAB_KEY];

type BottomTabsState = {
  activeTab: TabKeys;
  setActiveTab: (tab: TabKeys) => void;
};

export const useBottomTabsStore = create<BottomTabsState>((set) => ({
  activeTab: TAB_KEY.musicList,
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
