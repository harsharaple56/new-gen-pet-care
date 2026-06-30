import type { PageMeta } from '../types';

interface Props {
  meta: PageMeta;
  onPage: (page: number) => void;
}

export function Pagination({ meta, onPage }: Props) {
  return (
    <div className="pagination">
      <span style={{ color: 'var(--muted)', fontSize: 13 }}>
        {meta.total} total · page {meta.page} of {meta.totalPages}
      </span>
      <button className="btn sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
        Prev
      </button>
      <button className="btn sm" disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>
        Next
      </button>
    </div>
  );
}
