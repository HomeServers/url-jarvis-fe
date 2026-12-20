/**
 * 태그 색상. 서버가 color를 지정하지 않은 태그는 이름으로부터 결정적으로 색을 뽑아
 * 같은 태그가 항상 같은 색으로 보이게 한다.
 */
const TAG_PALETTE = [
  'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-200',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-200',
  'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-200',
  'bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-200',
  'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-200',
  'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/60 dark:text-cyan-200',
  'bg-orange-100 text-orange-700 dark:bg-orange-900/60 dark:text-orange-200',
  'bg-teal-100 text-teal-700 dark:bg-teal-900/60 dark:text-teal-200',
] as const;

export function tagColorClass(name: string): string {
  // djb2 해시 - 짧은 문자열에서도 분포가 고른 편이다
  let hash = 5381;
  for (let i = 0; i < name.length; i += 1) {
    hash = ((hash << 5) + hash + name.charCodeAt(i)) | 0;
  }
  return TAG_PALETTE[Math.abs(hash) % TAG_PALETTE.length];
}
