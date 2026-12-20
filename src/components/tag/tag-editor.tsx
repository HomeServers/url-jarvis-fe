'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { useTagStore } from '@/stores/tag-store';
import { TagChip } from './tag-chip';
import type { Tag } from '@/types/tag';

interface TagEditorProps {
  urlId: number;
  tags: Tag[];
  /** 서버가 돌려준 최신 태그 목록으로 부모 상태를 갱신한다 */
  onChange: (tags: Tag[]) => void;
}

/**
 * URL 카드에 붙는 인라인 태그 편집기.
 * 태그를 추가하면 서버에서 없는 이름은 새 태그로 만들어 준다.
 */
export function TagEditor({ urlId, tags, onChange }: TagEditorProps) {
  const [adding, setAdding] = useState(false);
  const [input, setInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const allTags = useTagStore((s) => s.tags);
  const fetchTags = useTagStore((s) => s.fetchTags);

  useEffect(() => {
    if (adding) {
      fetchTags();
      inputRef.current?.focus();
    }
  }, [adding, fetchTags]);

  // 입력 영역 바깥을 클릭하면 닫는다
  useEffect(() => {
    if (!adding) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setAdding(false);
        setInput('');
        setError(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [adding]);

  const attachedNames = useMemo(() => new Set(tags.map((t) => t.name)), [tags]);

  const suggestions = useMemo(() => {
    const keyword = input.trim().toLowerCase();
    return allTags
      .filter((t) => !attachedNames.has(t.name) && (!keyword || t.name.includes(keyword)))
      .slice(0, 6);
  }, [allTags, attachedNames, input]);

  const addTag = async (rawName: string) => {
    const name = rawName.trim();
    if (!name || saving) return;
    if (attachedNames.has(name.toLowerCase())) {
      setInput('');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await apiClient<Tag[]>(`/api/urls/${urlId}/tags`, {
        method: 'POST',
        body: JSON.stringify({ tags: [name] }),
      });
      onChange(res.data);
      setInput('');
      // 새 태그가 생겼을 수 있으니 전역 목록도 갱신
      fetchTags(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '태그 추가에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const removeTag = async (tagId: number) => {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await apiClient<Tag[]>(`/api/urls/${urlId}/tags/${tagId}`, {
        method: 'DELETE',
      });
      onChange(res.data);
      fetchTags(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '태그 삭제에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={containerRef} className="relative flex flex-wrap items-center gap-1.5">
      {tags.map((tag) => (
        <TagChip
          key={tag.id}
          name={tag.name}
          disabled={saving}
          onRemove={() => removeTag(tag.id)}
        />
      ))}

      {adding ? (
        <div className="relative">
          <input
            ref={inputRef}
            value={input}
            disabled={saving}
            placeholder="태그 입력 후 Enter"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                addTag(input);
              } else if (e.key === 'Escape') {
                setAdding(false);
                setInput('');
              }
            }}
            className="w-40 rounded-full border border-gray-300 px-2.5 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />

          {suggestions.length > 0 && (
            <ul className="absolute left-0 top-full z-20 mt-1 max-h-48 w-44 overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
              {suggestions.map((tag) => (
                <li key={tag.id}>
                  <button
                    type="button"
                    onClick={() => addTag(tag.name)}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    <span>#{tag.name}</span>
                    <span className="text-gray-400">{tag.urlCount}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setAdding(true);
          }}
          className="inline-flex items-center gap-0.5 rounded-full border border-dashed border-gray-300 px-2.5 py-0.5 text-xs text-gray-500 transition-colors hover:border-blue-400 hover:text-blue-600 dark:border-gray-600 dark:text-gray-400 dark:hover:border-blue-500 dark:hover:text-blue-400"
        >
          <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 5a.75.75 0 01.75.75v3.5h3.5a.75.75 0 010 1.5h-3.5v3.5a.75.75 0 01-1.5 0v-3.5h-3.5a.75.75 0 010-1.5h3.5v-3.5A.75.75 0 0110 5z" />
          </svg>
          태그
        </button>
      )}

      {error && <span className="w-full text-xs text-red-500">{error}</span>}
    </div>
  );
}
