import { getPlaylist } from "@/apis/music";
import { gequbao_wangyiyun } from "@/mock/gequbao";
import { useQuery } from "@tanstack/react-query";
import type { Song } from "amplitudejs";
import { useEffect, useState } from "react";

type CategoryWangyiyunProps = {
  onSearchComplete: (list: Song[]) => void;
  onSearchStart: () => void;
  onSelectCategory: (name: string) => void;
};

type CategoryItem = {
  id: number;
  name: string;
};

const initialId = gequbao_wangyiyun[0]?.id;

export function CategoryWangyiyun(props: CategoryWangyiyunProps) {
  const { onSearchComplete, onSearchStart, onSelectCategory } = props;
  const [listId, setListId] = useState(initialId);
  const { data, isFetching } = useQuery({
    queryKey: ["gequbao_wangyiyun_init_data" + listId],
    queryFn: async () => {
      const { data } = await getPlaylist({ id: listId as number });
      const { tracks = [] } = data ?? {};
      return tracks as Song[];
    },
    enabled: !!listId,
    staleTime: 1000 * 60 * 60, // 60 分钟,
    // refetchOnMount: "always",
  });

  const handleSearch = async (item: CategoryItem) => {
    const { id, name } = item;
    setListId(id);
    onSelectCategory?.(name);
  };

  useEffect(() => {
    if (data) {
      onSearchComplete?.(data as Song[]);
    }
  }, [data]);

  useEffect(() => {
    if (isFetching) {
      onSearchStart?.();
    }
  }, [isFetching]);

  return (
    <div className="flex gap-2 flex-wrap">
      <span className="flex shrink-0 py-0.5">榜单分类: </span>
      <div className="flex-1 gap-1 flex flex-wrap">
        {gequbao_wangyiyun.map((item) => {
          const { id, name } = item;
          return (
            <button
              className="shrink-0 category-button"
              key={id}
              onClick={() => handleSearch(item)}
            >
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
