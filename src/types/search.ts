export interface SearchRequest {
  query: string;
  topK?: number;
  /** 지정한 태그를 모두 가진 URL로 검색 범위를 좁힌다 (전체 검색 전용) */
  tags?: string[];
}

export interface SearchSource {
  urlId: number;
  url: string;
  title: string;
  thumbnail: string | null;
  domain: string;
  matchedContent: string;
  score: number;
}

export interface SearchResult {
  answer: string;
  sources: SearchSource[];
}
