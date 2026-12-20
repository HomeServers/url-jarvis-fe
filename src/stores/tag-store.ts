import { create } from 'zustand';
import { apiClient } from '@/lib/api-client';
import type { TagWithCount } from '@/types/tag';

interface TagState {
  tags: TagWithCount[];
  loaded: boolean;
  /** 이미 불러왔으면 재요청하지 않는다. 태그 변경 후에는 force로 갱신한다. */
  fetchTags: (force?: boolean) => Promise<void>;
}

/**
 * 태그 목록은 자동완성/필터 바 등 여러 곳에서 필요해서 전역으로 한 번만 받아둔다.
 */
export const useTagStore = create<TagState>((set, get) => ({
  tags: [],
  loaded: false,

  fetchTags: async (force = false) => {
    if (get().loaded && !force) return;
    try {
      const res = await apiClient<TagWithCount[]>('/api/tags');
      set({ tags: res.data ?? [], loaded: true });
    } catch {
      // 401은 api-client가 로그아웃 처리, 그 외에는 태그 없이 동작
      set({ loaded: true });
    }
  },
}));
