export interface Tag {
  id: number;
  name: string;
  color: string | null;
}

/** 태그 목록 API(/api/tags)는 태그가 달린 URL 개수를 함께 내려준다. */
export interface TagWithCount extends Tag {
  urlCount: number;
}
