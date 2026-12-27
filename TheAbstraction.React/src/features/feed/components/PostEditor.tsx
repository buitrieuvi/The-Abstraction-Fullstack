import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import { TextStyle } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import CharacterCount from '@tiptap/extension-character-count'
import {
  FiBold,
  FiItalic,
  FiUnderline,
  FiList,
  FiCode,
  FiLink,
  FiMinus,
  FiMessageSquare,
  FiType,
} from 'react-icons/fi'

interface PostEditorProps {
  onChange: (html: string, text: string) => void
}

export function PostEditor({ onChange }: PostEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: 'text-red-400 underline cursor-pointer',
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
      CharacterCount.configure({
        limit: 5000,
      }),
    ],

    content: '<p></p>',

    onUpdate: ({ editor }) => {
      onChange(editor.getHTML(), editor.getText())
    },

    editorProps: {
      attributes: {
        class: 'tiptap-content outline-none min-h-[130px] px-4 py-3',
        'aria-label': 'Nội dung bài viết',
      },
    },
  })

  if (!editor) return null

  const toolbarButton = (
    label: string,
    icon: React.ReactNode,
    active: boolean,
    onClick: () => void,
  ) => (
    <button
      key={label}
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`
        flex h-8 w-8 items-center justify-center rounded-md
        transition-colors
        ${
          active
            ? 'bg-red-500/20 text-red-400'
            : 'text-gray-400 hover:bg-white/10 hover:text-white'
        }
      `}
    >
      {icon}
    </button>
  )

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('Nhập đường dẫn:', previousUrl)

    if (url === null) return

    if (!url.trim()) {
      editor.chain().focus().unsetLink().run()
      return
    }

    editor.chain().focus().setLink({ href: url.trim() }).run()
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111c18]">
      {/* Formatting toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-white/10 px-3 py-2">

        {toolbarButton(
          'In đậm',
          <FiBold />,
          editor.isActive('bold'),
          () => editor.chain().focus().toggleBold().run(),
        )}

        {toolbarButton(
          'In nghiêng',
          <FiItalic />,
          editor.isActive('italic'),
          () => editor.chain().focus().toggleItalic().run(),
        )}

        {toolbarButton(
          'Gạch chân',
          <FiUnderline />,
          editor.isActive('underline'),
          () => editor.chain().focus().toggleUnderline().run(),
        )}

        {toolbarButton(
          'Gạch ngang',
          <span className="font-bold line-through">S</span>,
          editor.isActive('strike'),
          () => editor.chain().focus().toggleStrike().run(),
        )}

        <div className="mx-1 h-5 w-px bg-white/10" />

        {toolbarButton(
          'Tiêu đề',
          <FiType />,
          editor.isActive('heading', { level: 2 }),
          () =>
            editor.chain().focus().toggleHeading({ level: 2 }).run(),
        )}

        {toolbarButton(
          'Trích dẫn',
          <FiMessageSquare />,
          editor.isActive('blockquote'),
          () => editor.chain().focus().toggleBlockquote().run(),
        )}

        {toolbarButton(
          'Danh sách',
          <FiList />,
          editor.isActive('bulletList'),
          () => editor.chain().focus().toggleBulletList().run(),
        )}

        {toolbarButton(
          'Danh sách đánh số',
          <FiList />,
          editor.isActive('orderedList'),
          () => editor.chain().focus().toggleOrderedList().run(),
        )}

        {toolbarButton(
          'Code',
          <FiCode />,
          editor.isActive('code'),
          () => editor.chain().focus().toggleCode().run(),
        )}

        <div className="mx-1 h-5 w-px bg-white/10" />

        {toolbarButton(
          'Chèn liên kết',
          <FiLink />,
          editor.isActive('link'),
          setLink,
        )}

        {toolbarButton(
          'Gạch ngang phân cách',
          <FiMinus />,
          false,
          () => editor.chain().focus().setHorizontalRule().run(),
        )}

        {/* Text color */}
        <label
          title="Màu chữ"
          className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-gray-400 hover:bg-white/10"
        >
          <FiType />
          <input
            type="color"
            defaultValue="#e5e7eb"
            aria-label="Chọn màu chữ"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={(event) =>
              editor.chain().focus().setColor(event.target.value).run()
            }
          />
        </label>

        {/* Highlight */}
        <label
          title="Màu đánh dấu"
          className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-gray-400 hover:bg-white/10"
        >
          <FiType />
          <input
            type="color"
            defaultValue="#facc15"
            aria-label="Chọn màu đánh dấu"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={(event) =>
              editor
                .chain()
                .focus()
                .toggleHighlight({ color: event.target.value })
                .run()
            }
          />
        </label>
      </div>

      {/* Editor content */}
      <EditorContent
        editor={editor}
        className="
          text-[15px] leading-7 text-gray-200
          [&_.tiptap-content]:min-h-[130px]
          [&_.tiptap-content]:outline-none
          [&_.tiptap-content_p]:mb-2
          [&_.tiptap-content_h2]:mb-3
          [&_.tiptap-content_h2]:mt-3
          [&_.tiptap-content_h2]:text-xl
          [&_.tiptap-content_h2]:font-bold
          [&_.tiptap-content_blockquote]:my-3
          [&_.tiptap-content_blockquote]:border-l-[3px]
          [&_.tiptap-content_blockquote]:border-red-400
          [&_.tiptap-content_blockquote]:pl-4
          [&_.tiptap-content_blockquote]:text-gray-400
          [&_.tiptap-content_blockquote]:italic
          [&_.tiptap-content_ul]:list-disc
          [&_.tiptap-content_ul]:pl-6
          [&_.tiptap-content_ol]:list-decimal
          [&_.tiptap-content_ol]:pl-6
          [&_.tiptap-content_hr]:my-4
          [&_.tiptap-content_hr]:border-white/10
          [&_.tiptap-content_code]:rounded
          [&_.tiptap-content_code]:bg-white/10
          [&_.tiptap-content_code]:px-1
        "
      />

      {/* Character count */}
      <div className="flex justify-end border-t border-white/10 px-4 py-2">
        <span className="text-xs text-gray-500">
          {editor.storage.characterCount.characters()}/5000 ký tự
        </span>
      </div>
    </div>
  )
}