'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import type { UrlResponse } from '@/types/url';

const MAX_MEMO_LENGTH = 2000;

interface UrlMemoEditorProps {
  urlId: number;
  memo: string | null;
  onSaved: (url: UrlResponse) => void;
}

/**
 * URL 메모 편집기. 저장한 메모는 서버에서 별도 청크로 임베딩되어 검색 대상에 포함된다.
 */
export function UrlMemoEditor({ urlId, memo, onSaved }: UrlMemoEditorProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(memo ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startEditing = () => {
    setDraft(memo ?? '');
    setError(null);
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const trimmed = draft.trim();
      const res = await apiClient<UrlResponse>(`/api/urls/${urlId}/memo`, {
        method: 'PUT',
        body: JSON.stringify({ memo: trimmed === '' ? null : trimmed }),
      });
      onSaved(res.data);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '메모 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">메모</h3>
          <Button variant="ghost" size="sm" onClick={startEditing}>
            {memo ? '수정' : '메모 추가'}
          </Button>
        </div>

        {memo ? (
          <p className="whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:bg-gray-800/60 dark:text-gray-200">
            {memo}
          </p>
        ) : (
          <p className="text-sm text-gray-400 dark:text-gray-500">
            이 링크가 어떤 내용인지 메모를 남겨보세요. 메모도 검색됩니다.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">메모</h3>

      <textarea
        value={draft}
        autoFocus
        rows={4}
        maxLength={MAX_MEMO_LENGTH}
        disabled={saving}
        placeholder="예: 코루틴 예외 처리 정리글. 나중에 팀 공유용으로 쓸 것"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          // Cmd/Ctrl + Enter로 저장
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') save();
          if (e.key === 'Escape') setEditing(false);
        }}
        className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">
          {draft.length} / {MAX_MEMO_LENGTH}
        </span>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setEditing(false)} disabled={saving}>
            취소
          </Button>
          <Button size="sm" onClick={save} loading={saving}>
            저장
          </Button>
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
