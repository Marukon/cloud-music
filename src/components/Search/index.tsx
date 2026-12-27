import { searchMusic } from "@/apis/music";
import { useQuery } from "@tanstack/react-query";
import type { Song } from "amplitudejs";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type SearchMusicProps = {
  onSearchComplete: (musics: Song[]) => void;
  onSearchStart: () => void;
  keyword: string;
};

export function SearchMusic(props: SearchMusicProps) {
  const { keyword, onSearchComplete, onSearchStart } = props;
  const [searchWord, setSearchWord] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { data, isFetching } = useQuery({
    queryKey: ["searchMusic", searchWord],
    queryFn: async () => {
      const { data } = await searchMusic({ word: searchWord });
      const { songs } = data ?? {};
      return songs as Song[];
    },
    enabled: !!searchWord,
    staleTime: 1000 * 60 * 60, // 60 分钟,
  });

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const inputValue = inputRef.current?.value;
    if (!inputValue) {
      return;
    }
    setSearchWord(inputValue);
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

  useEffect(() => {
    if (keyword) {
      setSearchWord(keyword);
    }
  }, [keyword]);

  return (
    <form
      className="search-container flex items-center flex-1"
      onSubmit={handleSearch}
    >
      <input
        type="text"
        className="search-input flex-1"
        ref={inputRef}
        placeholder="搜索音乐、歌手、专辑..."
      />
      <button className="search-btn flex shrink-0" type="submit">
        <Search size={16} />
      </button>
    </form>
  );
}
