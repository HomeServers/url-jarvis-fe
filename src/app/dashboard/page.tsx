'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { POLLING_INTERVAL } from '@/lib/constants';
import { usePolling } from '@/hooks/use-polling';
import { useTagStore } from '@/stores/tag-store';
import { UrlRegisterForm } from '@/components/url/url-register-form';
import { UrlListItem } from '@/components/url/url-list-item';
import { TagFilterBar } from '@/components/tag/tag-filter-bar';
import { Pagination } from '@/components/ui/pagination';
import { UrlListSkeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import type { PaginatedData } from '@/types/api';
import type { Tag } from '@/types/tag';
import type { UrlResponse } from '@/types/url';

export default function DashboardPage() {
  const [urls, setUrls] = useState<UrlResponse[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const fetchTags = useTagStore((s) => s.fetchTags);

  const fetchUrls = useCallback(
    async (pageNum: number, tags: string[], showLoading = false) => {
      if (showLoading) setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(pageNum), size: '20' });
        tags.forEach((tag) => params.append('tags', tag));

        const res = await apiClient<PaginatedData<UrlResponse>>(`/api/urls?${params}`);
        setUrls(res.data.content);
        setTotalPages(res.data.totalPages);
      } catch {
        // 401 시 auth guard가 리다이렉트 처리
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchUrls(page, selectedTags, true);
  }, [page, selectedTags, fetchUrls]);

  // PENDING 또는 CRAWLING URL이 있으면 폴링
  const hasActiveUrls = urls.some(
    (u) => u.status === 'PENDING' || u.status === 'CRAWLING',
  );

  usePolling(
    () => fetchUrls(page, selectedTags),
    POLLING_INTERVAL,
    hasActiveUrls,
  );

  const handleRegistered = (newUrl: UrlResponse) => {
    // 태그 필터가 걸려 있으면 새 URL은 목록 조건에 맞지 않으므로 필터를 푼다
    if (selectedTags.length > 0) {
      setSelectedTags([]);
      setPage(0);
      return;
    }
    // 첫 페이지면 목록 앞에 추가, 아니면 첫 페이지로 이동
    if (page === 0) {
      setUrls((prev) => [newUrl, ...prev]);
    } else {
      setPage(0);
    }
  };

  const handleTagsChange = (urlId: number, tags: Tag[]) => {
    setUrls((prev) => prev.map((u) => (u.id === urlId ? { ...u, tags } : u)));
  };

  const handleFilterChange = (tags: string[]) => {
    setSelectedTags(tags);
    setPage(0);
  };

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">URL 관리</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          URL을 등록하면 자동으로 크롤링하여 검색할 수 있습니다.
        </p>
      </div>

      <UrlRegisterForm onRegistered={handleRegistered} />

      <TagFilterBar selected={selectedTags} onChange={handleFilterChange} />

      {loading ? (
        <UrlListSkeleton />
      ) : urls.length === 0 ? (
        <EmptyState
          title={selectedTags.length > 0 ? '조건에 맞는 URL이 없습니다' : '등록된 URL이 없습니다'}
          description={
            selectedTags.length > 0
              ? '선택한 태그를 모두 가진 URL이 없습니다. 태그를 줄여보세요.'
              : '위 입력란에 URL을 등록해보세요.'
          }
        />
      ) : (
        <div className="space-y-3">
          {urls.map((url) => (
            <UrlListItem key={url.id} url={url} onTagsChange={handleTagsChange} />
          ))}
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
