import { kugouSingerData } from "@/mock/kugouSinger";
import { CategoryWangyiyun, type CategoryItem } from "./Wangyiyun";
import { useState } from "react";
import "./style.css";
import { Images } from "../Image";

type CategoryProps = {
  onSelectCategory: (item: CategoryItem) => void;
  onSearch?: (item: CategoryItem) => void;
};

const initialSingerList = kugouSingerData.info[0]?.singer ?? [];

export function Category(props: CategoryProps) {
  const { onSelectCategory, onSearch } = props;
  const [singerList, setSingerList] = useState<any[]>(initialSingerList);
  const showSinger = (singer: any) => {
    setSingerList(singer.singer);
  };
  const handleSelectCategory = (item: CategoryItem) => {
    onSelectCategory?.(item);
  };

  const handleSearch = (item: CategoryItem) => {
    onSearch?.(item);
  };
  return (
    <div className="flex flex-col gap-3 h-full category-list-wrap">
      <CategoryWangyiyun onSelectCategory={handleSelectCategory} />
      <div className="flex gap-2  flex-wrap">
        <span className="flex shrink-0 py-0.5">歌曲类型: </span>
        <div className="flex-1 gap-2 flex flex-wrap">
          {kugouSingerData.enu_list.types.map((item) => {
            const { value, key } = item;
            return (
              <button
                className="shrink-0 cursor-pointer category-button"
                key={key}
                onClick={() =>
                  handleSearch({
                    id: key,
                    name: value,
                  })
                }
              >
                {value}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex gap-2   flex-wrap">
        <span className="flex shrink-0 py-0.5">歌手类型: </span>
        <div className="flex-1 gap-2 flex flex-wrap">
          {kugouSingerData.enu_list.sextypes.map((item) => {
            const { value, key } = item;
            return (
              <button
                className="shrink-0 cursor-pointe category-button"
                key={key}
                onClick={() =>
                  handleSearch({
                    id: key,
                    name: value,
                  })
                }
              >
                {value}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <span className="flex shrink-0 py-0.5">歌手分类: </span>
        <div className="flex-1 gap-1 flex flex-wrap">
          {kugouSingerData.info.map((item, index) => {
            const { title } = item;
            return (
              <button
                onClick={() => showSinger(item)}
                className="shrink-0 cursor-pointer category-button"
                key={index}
              >
                {title}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap gap-y-2 gap-x-1 overflow-y-auto padding-bottom-tab singer-list-wrap">
        {singerList.map((item) => {
          const { imgurl, singername, singerid } = item;
          const url = imgurl.replace("{size}", "100");
          return (
            <div
              className="flex flex-col items-center gap-1 cursor-pointer w-15 p-1 hover:bg-white/10 overflow-hidden rounded-sm group/song-item shrink-0 text-[12px]"
              key={singerid}
              onClick={() =>
                handleSearch({
                  id: singerid,
                  name: singername,
                })
              }
              title={singername}
            >
              <div className="w-[48px] h-[48px] rounded-[4px] block overflow-hidden bg-white/10">
                <Images
                  className="w-full h-full object-cover  block"
                  src={url}
                  alt={singername}
                />
              </div>
              <span className="text-center line-clamp-2 group-hover/song-item:text-[var(--app-theme-color)]">
                {singername}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
