import { gequbao_wangyiyun } from "@/mock/gequbao";

type CategoryWangyiyunProps = {
  onSelectCategory: (item: CategoryItem) => void;
};

export type CategoryItem = {
  id: number;
  name: string;
};

export function CategoryWangyiyun(props: CategoryWangyiyunProps) {
  const { onSelectCategory } = props;

  const handleSearch = async (item: CategoryItem) => {
    onSelectCategory?.(item);
  };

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
