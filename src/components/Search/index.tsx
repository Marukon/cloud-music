import { Search } from "lucide-react";
import { useRef } from "react";

export type SearchResultItem = {
  keyword: string;
};

type SearchMusicProps = {
  onSearch?: (item: SearchResultItem) => void;
};

export function SearchMusic(props: SearchMusicProps) {
  const { onSearch } = props;
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const inputValue = inputRef.current?.value;
    if (!inputValue) {
      return;
    }
    onSearch?.({
      keyword: inputValue,
    });
  };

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
