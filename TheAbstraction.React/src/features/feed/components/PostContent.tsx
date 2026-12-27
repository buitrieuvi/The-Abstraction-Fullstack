import DOMPurify from 'dompurify'

interface PostContentProps {
  content: string
}

export function PostContent({ content }: PostContentProps) {
  const sanitizedContent = DOMPurify.sanitize(content)

  return (
    <article
      className="
        text-[15px] leading-7 text-gray-200
        break-words
        [&_p]:mb-3
        [&_p:last-child]:mb-0
        [&_blockquote]:my-4
        [&_blockquote]:border-l-[3px]
        [&_blockquote]:border-[#e34b44]
        [&_blockquote]:pl-4
        [&_blockquote]:text-gray-400
        [&_blockquote]:italic
        [&_strong]:font-bold
        [&_em]:italic
        [&_u]:underline
        [&_a]:text-[#e34b44]
        [&_a]:underline
        [&_ul]:my-3
        [&_ul]:list-disc
        [&_ul]:pl-6
        [&_ol]:my-3
        [&_ol]:list-decimal
        [&_ol]:pl-6
      "
      dangerouslySetInnerHTML={{ __html: sanitizedContent }}
    />
  )
}