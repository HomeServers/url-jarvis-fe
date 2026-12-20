'use client';

import DOMPurify from 'dompurify';
import Markdown from 'react-markdown';

interface RichTextProps {
  content: string;
  className?: string;
}

const HTML_TAG_REGEX = /<\/?[a-z][\s\S]*?>/i;

export function RichText({ content, className = '' }: RichTextProps) {
  const isHtml = HTML_TAG_REGEX.test(content);

  if (isHtml) {
    // 크롤링한 외부 콘텐츠이므로 스크립트/이벤트 핸들러를 제거한 뒤 렌더링한다 (XSS 방지)
    const safeHtml = DOMPurify.isSupported ? DOMPurify.sanitize(content) : '';
    return (
      <div
        className={`prose prose-sm dark:prose-invert max-w-none ${className}`}
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    );
  }

  return (
    <div className={`prose prose-sm dark:prose-invert max-w-none ${className}`}>
      <Markdown>{content}</Markdown>
    </div>
  );
}
