import { useEffect, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { TextAlign } from '@tiptap/extension-text-align';
import { Image } from '@tiptap/extension-image';
import { Link } from '@tiptap/extension-link';
import { Placeholder } from '@tiptap/extension-placeholder';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';
import { Typography } from '@tiptap/extension-typography';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';
import { CodeBlockLowlight } from '@tiptap/extension-code-block-lowlight';
import { createLowlight } from 'lowlight';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';
import css from 'highlight.js/lib/languages/css';
import html from 'highlight.js/lib/languages/xml';
import java from 'highlight.js/lib/languages/java';
import typescript from 'highlight.js/lib/languages/typescript';
import bash from 'highlight.js/lib/languages/bash';
import sql from 'highlight.js/lib/languages/sql';
import { Mathematics } from '@tiptap/extension-mathematics';
import 'katex/dist/katex.min.css';
import { useTranslation } from 'react-i18next';

import {
    Bold, Italic, Underline as UnderlineIcon, Strikethrough, Code, Code2,
    List, ListOrdered, Quote,
    AlignLeft, AlignCenter, AlignRight, AlignJustify,
    Link as LinkIcon, Image as ImageIcon, Table as TableIcon,
    Undo, Redo, Highlighter, Palette, Minus, Plus, RemoveFormatting,
    ChevronDown, Sigma,
} from 'lucide-react';

const lowlight = createLowlight();
lowlight.register('javascript', javascript);
lowlight.register('python', python);
lowlight.register('css', css);
lowlight.register('html', html);
lowlight.register('java', java);
lowlight.register('typescript', typescript);
lowlight.register('bash', bash);
lowlight.register('sql', sql);

const ToolbarButton = ({ onClick, active, disabled, title, children }) => (
    <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); onClick?.(); }}
        disabled={disabled}
        title={title}
        className={`
            flex items-center justify-center w-8 h-8 rounded text-sm transition-all duration-150
            ${active
                ? 'bg-violet-600 text-white shadow-inner'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }
            disabled:opacity-35 disabled:cursor-not-allowed
        `}
    >
        {children}
    </button>
);

const Divider = () => (
    <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-1 self-center shrink-0" />
);

const TEXT_COLORS = [
    '#000000', '#374151', '#6B7280', '#EF4444', '#F97316',
    '#EAB308', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899',
    '#06B6D4', '#ffffff',
];

const HIGHLIGHT_COLORS = [
    '#FEF08A', '#BBF7D0', '#BAE6FD', '#DDD6FE', '#FBCFE8',
    '#FED7AA', '#E2E8F0',
];

const ColorPicker = ({ colors, onSelect, icon: Icon, title }) => (
    <div className="relative group">
        <button
            type="button"
            title={title}
            className="flex items-center gap-0.5 px-1.5 h-8 rounded text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
        >
            <Icon size={14} />
            <ChevronDown size={10} />
        </button>
        <div className="absolute top-full left-0 mt-1 hidden group-focus-within:flex group-hover:flex z-50 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-2 gap-1 flex-wrap w-40">
            {colors.map((c) => (
                <button
                    key={c}
                    type="button"
                    onMouseDown={(e) => { e.preventDefault(); onSelect(c); }}
                    title={c}
                    style={{ background: c }}
                    className="w-6 h-6 rounded border border-slate-300 dark:border-slate-600 hover:scale-110 transition-transform"
                />
            ))}
            <button
                type="button"
                onMouseDown={(e) => { e.preventDefault(); onSelect(null); }}
                className="w-full text-xs text-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mt-1"
            >
                Quitar color
            </button>
        </div>
    </div>
);

export default function Editor({ props }) {
    const { t } = useTranslation()
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                codeBlock: false,
                heading: { levels: [1, 2, 3, 4, 5, 6] },
            }),
            Underline,
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            Image.configure({
                inline: false,
                allowBase64: true,
                HTMLAttributes: { class: 'rounded-lg max-w-full' },
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer' },
            }),
            Placeholder.configure({ placeholder: t('editor.placeholder') }),
            TextStyle,
            Color,
            Highlight.configure({ multicolor: true }),
            Typography,
            Table.configure({ resizable: true }),
            TableRow,
            TableHeader,
            TableCell,
            CodeBlockLowlight.configure({ lowlight }),
            Mathematics,
        ],
        content: props?.initialData || '',
        editorProps: {
            attributes: {
                class: 'blog-content min-h-[400px] px-6 py-5 focus:outline-none',
            },
        },
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            props?.onChange?.(null, { getData: () => html });
        },
    });

    useEffect(() => {
        if (!editor || !props?.initialData) return;
        const current = editor.getHTML();
        if (current !== props.initialData) {
            editor.commands.setContent(props.initialData, false);
        }
    }, [props?.initialData]);

    const insertImage = useCallback(() => {
        const url = window.prompt('URL de la imagen:');
        if (url) editor?.chain().focus().setImage({ src: url }).run();
    }, [editor]);

    const insertImageFromFile = useCallback(() => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const src = ev.target?.result;
                if (src) editor?.chain().focus().setImage({ src }).run();
            };
            reader.readAsDataURL(file);
        };
        input.click();
    }, [editor]);

    const setLink = useCallback(() => {
        const prev = editor?.getAttributes('link').href ?? '';
        const url = window.prompt('URL del enlace:', prev);
        if (url === null) return;
        if (url === '') { editor?.chain().focus().extendMarkRange('link').unsetLink().run(); return; }
        editor?.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }, [editor]);

    const insertTable = useCallback(() => {
        editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    }, [editor]);

    const insertMath = useCallback(() => {
        const expression = window.prompt('Expresión LaTeX (ej: E = mc^2 o \\frac{a}{b}):');
        if (!expression) return;
        editor?.chain().focus().insertContent(`$${expression}$`).run();
    }, [editor]);

    if (!editor) return null;

    const currentHeading = (() => {
        for (let level = 1; level <= 6; level++) {
            if (editor.isActive('heading', { level })) return `H${level}`;
        }
        return t('editor.paragraph') || 'Paragraph';
    })();

    return (
        <div className="border border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
            <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                <ToolbarButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title={t('editor.undo')}>
                    <Undo size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title={t('editor.redo')}>
                    <Redo size={14} />
                </ToolbarButton>
                <Divider />
                <div className="relative group">
                    <button
                        type="button"
                        className="flex items-center gap-1 h-8 px-2 rounded text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all min-w-19"
                    >
                        {currentHeading} <ChevronDown size={12} />
                    </button>
                    <div className="absolute top-full left-0 mt-1 hidden group-focus-within:flex group-hover:flex z-50 flex-col bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden w-36">
                        {[
                            { label: t('editor.paragraph'), action: () => editor.chain().focus().setParagraph().run() },
                            { label: t('editor.heading1'), action: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
                            { label: t('editor.heading2'), action: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
                            { label: t('editor.heading3'), action: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
                            { label: t('editor.heading4'), action: () => editor.chain().focus().toggleHeading({ level: 4 }).run() },
                            { label: t('editor.heading5'), action: () => editor.chain().focus().toggleHeading({ level: 5 }).run() },
                            { label: t('editor.heading6'), action: () => editor.chain().focus().toggleHeading({ level: 6 }).run() },
                        ].map(({ label, action }) => (
                            <button
                                key={label}
                                type="button"
                                onMouseDown={(e) => { e.preventDefault(); action(); }}
                                className="text-left px-3 py-1.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
                <Divider />
                <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title={t('editor.bold')}>
                    <Bold size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title={t('editor.italic')}>
                    <Italic size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title={t('editor.underline')}>
                    <UnderlineIcon size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title={t('editor.strike')}>
                    <Strikethrough size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title={t('editor.codeInline')}>
                    <Code size={14} />
                </ToolbarButton>
                <Divider />
                <ColorPicker
                    colors={TEXT_COLORS}
                    onSelect={(c) => c ? editor.chain().focus().setColor(c).run() : editor.chain().focus().unsetColor().run()}
                    icon={Palette}
                    title="Color de texto"
                />
                <ColorPicker
                    colors={HIGHLIGHT_COLORS}
                    onSelect={(c) => c ? editor.chain().focus().setHighlight({ color: c }).run() : editor.chain().focus().unsetHighlight().run()}
                    icon={Highlighter}
                    title="Resaltado"
                />
                <Divider />
                <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Alinear izquierda">
                    <AlignLeft size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Centrar">
                    <AlignCenter size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Alinear derecha">
                    <AlignRight size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('justify').run()} active={editor.isActive({ textAlign: 'justify' })} title="Justificar">
                    <AlignJustify size={14} />
                </ToolbarButton>
                <Divider />
                <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Lista sin orden">
                    <List size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Lista numerada">
                    <ListOrdered size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Cita">
                    <Quote size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} title={t('editor.codeBlock')}>
                    <Code2 size={14} />
                </ToolbarButton>
                <Divider />
                <ToolbarButton onClick={setLink} active={editor.isActive('link')} title={t('editor.insertLink')}>
                    <LinkIcon size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={insertImage} title={t('editor.insertImageUrl')}>
                    <ImageIcon size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={insertImageFromFile} title={t('editor.uploadImage')}>
                    <span className="text-xs font-bold leading-none">IMG</span>
                </ToolbarButton>
                <ToolbarButton onClick={insertTable} title={t('editor.insertTable')}>
                    <TableIcon size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title={t('editor.horizontalRule')}>
                    <Minus size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={insertMath} title={t('editor.insertMath')}>
                    <Sigma size={14} />
                </ToolbarButton>
                <Divider />
                <ToolbarButton onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} title={t('editor.clearFormatting')}>
                    <RemoveFormatting size={14} />
                </ToolbarButton>
                {editor.isActive('table') && (
                    <>
                        <Divider />
                        <ToolbarButton onClick={() => editor.chain().focus().addColumnAfter().run()} title={t('editor.addColumn')}>
                            <Plus size={14} />
                        </ToolbarButton>
                        <ToolbarButton onClick={() => editor.chain().focus().deleteColumn().run()} title={t('editor.deleteColumn')}>
                            <Minus size={14} />
                        </ToolbarButton>
                        <ToolbarButton onClick={() => editor.chain().focus().addRowAfter().run()} title={t('editor.addRow')}>
                            <span className="text-xs font-bold">+F</span>
                        </ToolbarButton>
                        <ToolbarButton onClick={() => editor.chain().focus().deleteRow().run()} title={t('editor.deleteRow')}>
                            <span className="text-xs font-bold">-F</span>
                        </ToolbarButton>
                        <ToolbarButton onClick={() => editor.chain().focus().deleteTable().run()} title={t('editor.deleteTable')}>
                            <span className="text-xs font-bold text-red-500">×T</span>
                        </ToolbarButton>
                    </>
                )}
            </div>
            <div className="bg-white dark:bg-slate-900">
                <style>{`
                    /* Placeholder */
                    .tiptap p.is-editor-empty:first-child::before {
                        content: attr(data-placeholder);
                        float: left;
                        color: #94a3b8;
                        pointer-events: none;
                        height: 0;
                    }
                    /* Celda seleccionada en tabla */
                    .tiptap .selectedCell { background: #ede9fe; }
                    .dark .tiptap .selectedCell { background: #2e1065; }
                    /* KaTeX dentro del editor */
                    .tiptap .Tiptap-mathematics-editor {
                        font-family: 'Fira Code', monospace;
                        background: #1e293b;
                        color: #a78bfa;
                        padding: 2px 6px;
                        border-radius: 4px;
                        font-size: 0.85em;
                    }
                    .tiptap .Tiptap-mathematics-render {
                        cursor: pointer;
                        padding: 0 2px;
                    }
                `}</style>
                <EditorContent editor={editor} />
            </div>
            <div className="flex justify-between items-center px-4 py-1.5 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
                <span className="italic">
                    {t('editor.tip')}
                </span>
                <span>
                    {editor.getText().trim().split(/\s+/).filter(Boolean).length} palabras
                </span>
            </div>
        </div>
    );
}