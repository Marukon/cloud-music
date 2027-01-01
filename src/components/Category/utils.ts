import { getPlaylist } from "@/apis/music";
import { queryOptions } from "@tanstack/react-query";

export function getCategoryMusicListQueryOptions(categoryId: number) {
  return queryOptions({
    queryKey: ["categoryMusicList", categoryId],
    queryFn: async () => {
      const { data } = await getPlaylist({ id: categoryId });
      return data?.list ?? [];
    },
    enabled: !!categoryId,
    staleTime: 0, // 10分钟
    gcTime: 0, // 10分钟
  });
}
