import { useEffect, useState } from "react";
import { Compass, Headphones, ListMusic } from "lucide-react";
import { cn } from "@/utils/cn";

import { TAB_KEY, type TabKeys } from "@/stores/useBottomTabsStore";

interface BottomTabProps {
  value?: TabKeys;
  className?: string;
  onChange?: (tab: TabKeys) => void;
  customPlayerIcon?(params: { active: boolean }): React.ReactNode;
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

export function BottomTab({
  value,
  className,
  onChange,
  customPlayerIcon,
}: BottomTabProps) {
  const [activeTab, setActiveTab] = useState<TabKeys>();
 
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
        `fixed left-0 right-0 bottom-0 z-50 border-t border-white/5 bg-[rgba(255, 255, 255, 0.08)]  backdrop-blur-sm pb-[env(safe-area-inset-bottom)] justify-center`,
        className,
      )}
    >
      <div className="w-full overflow-hidden flex py-1 items-center justify-around px-8 h-[52px]">
        {tabs.map(({ key, label, icon: Icon }) => {
          const active = currentTab === key;
          let iconNode: React.ReactNode = (
            <>
              <Icon
                size={24}
                strokeWidth={2}
                className={cn(
                  "transition-colors duration-200",
                  active ? "text-[var(--app-theme-color)]" : "text-[#FFF]",
                )}
              />
              <span
                className={cn(
                  "text-xs transition-colors duration-200",
                  active ? "font-semibold text-[var(--app-theme-color)]" : "text-[#FFF]",
                )}
              >
                {label}
              </span>
            </>
          );
          if (customPlayerIcon && key === TAB_KEY.player) {
            iconNode = customPlayerIcon({ active });
          }
          return (
            <button
              key={key}
              onClick={() => handleChange(key)}
              className="flex min-w-20 flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              {iconNode}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
