import { getPlaylist } from "@/apis/music";
import { wangyiyun_category } from "@/mock/wangyiyun";
import { queryOptions } from "@tanstack/react-query";

export function getCategoryMusicListQueryKey(categoryId: number) {
  return ["categoryMusicList", categoryId];
}

export function getCategoryMusicListQueryOptions(categoryId: number) {
  return queryOptions({
    queryKey: getCategoryMusicListQueryKey(categoryId),
    queryFn: async () => {
      const { data } = await getPlaylist({ id: categoryId });
      return data?.list ?? [];
    },
    enabled: !!categoryId,
    staleTime: 10 * 60 * 1000, // 10分钟
    gcTime: 10 * 60 * 1000, // 10分钟
  });
}

export const initialCategoryId = wangyiyun_category[0]?.id;