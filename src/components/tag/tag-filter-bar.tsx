'use client';

import { useEffect } from 'react';
import { useTagStore } from '@/stores/tag-store';
import { TagChip } from './tag-chip';

interface TagFilterBarProps {
  /** 선택된 태그 이름 목록 (AND 조건) */
  selected: string[];
  onChange: (selected: string[]) => void;
}

/**
 * 목록 상단의 카테고리 필터. 여러 개를 고르면 모두 가진 URL만 남는다(AND).
 */
export function TagFilterBar({ selected, onChange }: TagFilterBarProps) {
  const tags = useTagStore((s) => s.tags);
  const fetchTags = useTagStore((s) => s.fetchTags);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  if (tags.length === 0) return null;

  const toggle = (name: string) => {
    onChange(
      selected.includes(name)
        ? selected.filter((n) => n !== name)
        : [...selected, name],
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-xs font-medium text-gray-500 dark:text-gray-400">태그</span>

      {tags.map((tag) => (
        <TagChip
          key={tag.id}
          name={tag.name}
          count={tag.urlCount}
          selected={selected.includes(tag.name)}
          onClick={() => toggle(tag.name)}
        />
      ))}

      {selected.length > 0 && (
        <button
          type="button"
          onClick={() => onChange([])}
          className="ml-1 text-xs text-gray-500 underline-offset-2 hover:underline dark:text-gray-400"
        >
          필터 해제
        </button>
      )}
    </div>
  );
}
