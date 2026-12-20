'use client';

import Link from 'next/link';
import { UrlStatusBadge } from './url-status-badge';
import { TagEditor } from '@/components/tag/tag-editor';
import type { Tag } from '@/types/tag';
import type { UrlResponse } from '@/types/url';

interface UrlCardItemProps {
  url: UrlResponse;
  /** 카드에서 태그를 편집하면 목록 상태를 갱신한다 */
  onTagsChange: (urlId: number, tags: Tag[]) => void;
}

export function UrlCardItem({ url, onTagsChange }: UrlCardItemProps) {
  return (
    <div className="flex flex-col rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-blue-300 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-blue-800">
      {/* 태그 편집 버튼이 링크에 삼켜지지 않도록 상세 이동은 본문 영역에만 건다 */}
      <Link href={`/dashboard/urls/${url.id}`} className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-gray-900 dark:text-white">
            {url.title ?? url.url}
          </h3>
          <div className="shrink-0">
            <UrlStatusBadge status={url.status} />
          </div>
        </div>
        {url.description && (
          <p className="mt-2 line-clamp-3 text-xs text-gray-500 dark:text-gray-400">
            {url.description}
          </p>
        )}
        {url.memo && (
          <p className="mt-2 line-clamp-2 border-l-2 border-gray-200 pl-2 text-xs italic text-gray-600 dark:border-gray-600 dark:text-gray-300">
            {url.memo}
          </p>
        )}
        <p className="mt-auto truncate pt-3 text-xs text-gray-400 dark:text-gray-500">
          {url.domain}
        </p>
        {url.status === 'FAILED' && url.failReason && (
          <p className="mt-2 text-xs text-red-500">{url.failReason}</p>
        )}
      </Link>

      <div className="mt-3">
        <TagEditor
          urlId={url.id}
          tags={url.tags}
          onChange={(tags) => onTagsChange(url.id, tags)}
        />
      </div>
    </div>
  );
}
