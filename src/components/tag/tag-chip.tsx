'use client';

import { tagColorClass } from '@/lib/tag-color';

interface TagChipProps {
  name: string;
  /** 지정 시 X 버튼이 노출된다 */
  onRemove?: () => void;
  /** 지정 시 칩 전체가 클릭 가능해진다 (필터 토글 등) */
  onClick?: () => void;
  selected?: boolean;
  count?: number;
  disabled?: boolean;
}

export function TagChip({ name, onRemove, onClick, selected, count, disabled }: TagChipProps) {
  const base =
    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors';
  const color = selected
    ? 'bg-blue-600 text-white dark:bg-blue-500'
    : tagColorClass(name);
  const interactive = onClick ? 'cursor-pointer hover:opacity-80' : '';

  const content = (
    <>
      <span className="opacity-60">#</span>
      {name}
      {count !== undefined && <span className="opacity-60">{count}</span>}
      {onRemove && (
        <button
          type="button"
          aria-label={`${name} 태그 제거`}
          disabled={disabled}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 rounded-full p-0.5 hover:bg-black/10 disabled:opacity-50 dark:hover:bg-white/20"
        >
          <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onClick();
        }}
        className={`${base} ${color} ${interactive} disabled:opacity-50`}
      >
        {content}
      </button>
    );
  }

  return <span className={`${base} ${color}`}>{content}</span>;
}
