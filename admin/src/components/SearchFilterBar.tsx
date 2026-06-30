import { useEffect, useState, type ReactNode } from 'react';

interface Props {
  searchValue: string;
  onSearch: (value: string) => void;
  placeholder?: string;
  children?: ReactNode;
}

export function SearchFilterBar({ searchValue, onSearch, placeholder = 'Search…', children }: Props) {
  const [local, setLocal] = useState(searchValue);
  useEffect(() => {
    const id = setTimeout(() => onSearch(local), 350);
    return () => clearTimeout(id);
  }, [local, onSearch]);
  return (
    <div className="filter-bar">
      <input
        aria-label="search"
        value={local}
        placeholder={placeholder}
        onChange={(e) => setLocal(e.target.value)}
        style={{ minWidth: 240 }}
      />
      {children}
    </div>
  );
}
