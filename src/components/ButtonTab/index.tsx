import { useEffect, useState } from "react";
import { Compass, Headphones, ListMusic } from "lucide-react";
import { cn } from "@/utils/cn";
import { MusicLogo } from "../Logo";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { useShallow } from "zustand/shallow";
import { TAB_KEY, type TabKeys } from "@/stores/useBottomTabsStore";

interface BottomTabProps {
  value?: TabKeys;
  className?: string;
  onChange?: (tab: TabKeys) => void;
}

const tabs = [
  {
    key: TAB_KEY.musicList,
    label: "歌曲",
    icon: ListMusic,
  },
  {
    key: TAB_KEY.player,
    label: "听歌",
    icon: Headphones,
  },
  {
    key: TAB_KEY.discover,
    label: "发现",
    icon: Compass,
  },
];

export function BottomTab({ value, onChange, className }: BottomTabProps) {
  const [activeTab, setActiveTab] = useState<TabKeys>();
  const { isPlaying } = usePlayerStore(
    useShallow((state) => {
      return {
        isPlaying: state.isPlaying,
      };
    }),
  );
  const currentTab = value ?? activeTab;

  const handleChange = (tab: TabKeys) => {
    setActiveTab(tab);
    onChange?.(tab);
  };

  useEffect(() => {
    if (value) {
      setActiveTab(value);
    }
  }, [value]);

  return (
    <nav
      className={cn(
        `fixed inset-x-0 bottom-0 z-50 border-t border-white/5 bg-[rgba(255, 255, 255, 0.08)]  backdrop-blur-sm pb-[env(safe-area-inset-bottom)]`,
        className,
      )}
    >
      <div className="mx-auto flex py-1 max-w-lg items-center justify-around px-8">
        {tabs.map(({ key, label, icon: Icon }) => {
          const active = currentTab === key;
          return (
            <button
              key={key}
              onClick={() => handleChange(key)}
              className="flex min-w-20 flex-col items-center justify-center gap-0.5"
            >
              {key !== TAB_KEY.player && (
                <>
                  <Icon
                    size={24}
                    strokeWidth={2}
                    className={cn(
                      "transition-colors duration-200",
                      active ? "text-[#03dd6c]" : "text-[#FFF]",
                    )}
                  />
                  <span
                    className={cn(
                      "text-xs transition-colors duration-200",
                      active ? "font-semibold text-[#03dd6c]" : "text-[#FFF]",
                    )}
                  >
                    {label}
                  </span>
                </>
              )}
              {/* rounded-[8px] bg-[#FFF]/16 backdrop-blur-xs shadow-[0px_0px_9px_-4px_#000] */}
              {key === TAB_KEY.player && (
                <span className="flex items-center justify-center size-11 rounded-[8px] bg-[#FFF]/6 backdrop-blur-xs">
                  <MusicLogo
                    size={40}
                    playing={isPlaying}
                    fillColor={active ? "#03dd6c" : "#FFF"}
                    backgroundColor="transparent"
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
