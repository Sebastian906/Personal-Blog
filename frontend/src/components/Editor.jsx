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

import {
    Bold, Italic, Underline as UnderlineIcon, Strikethrough, Code, Code2,
    Heading1, Heading2, Heading3, List, ListOrdered, Quote,
    AlignLeft, AlignCenter, AlignRight, AlignJustify,
    Link as LinkIcon, Image as ImageIcon, Table as TableIcon,
    Undo, Redo, Highlighter, Palette, Minus, Plus, RemoveFormatting,
    ChevronDown,
} from 'lucide-react';

const lowlight = createLowlight();
lowlight.register('javascript', javascript);
lowlight.register('python', python);
lowlight.register('css', css);
lowlight.register('html', html);
lowlight.register('java', java);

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
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                codeBlock: false,
                heading: { levels: [1, 2, 3, 4, 5, 6] },
            }),
            Underline,
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            Image.configure({ inline: false, allowBase64: true }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer' },
            }),
            Placeholder.configure({ placeholder: 'Escribe el contenido de tu blog aquí...' }),
            TextStyle,
            Color,
            Highlight.configure({ multicolor: true }),
            Typography,
            Table.configure({ resizable: true }),
            TableRow,
            TableHeader,
            TableCell,
            CodeBlockLowlight.configure({ lowlight }),
        ],
        content: props?.initialData || '',
        editorProps: {
            attributes: {
                class: 'prose prose-slate dark:prose-invert max-w-none min-h-[400px] px-6 py-5 focus:outline-none',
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

    if (!editor) return null;

    const currentHeading = (() => {
        for (let level = 1; level <= 6; level++) {
            if (editor.isActive('heading', { level })) return `H${level}`;
        }
        return 'Párrafo';
    })();

    return (
        <div className="border border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">

            <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">

                <ToolbarButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Deshacer">
                    <Undo size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Rehacer">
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
                            { label: 'Párrafo', action: () => editor.chain().focus().setParagraph().run() },
                            { label: 'Encabezado 1', action: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
                            { label: 'Encabezado 2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
                            { label: 'Encabezado 3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
                            { label: 'Encabezado 4', action: () => editor.chain().focus().toggleHeading({ level: 4 }).run() },
                            { label: 'Encabezado 5', action: () => editor.chain().focus().toggleHeading({ level: 5 }).run() },
                            { label: 'Encabezado 6', action: () => editor.chain().focus().toggleHeading({ level: 6 }).run() },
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

                <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Negrita">
                    <Bold size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Cursiva">
                    <Italic size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Subrayado">
                    <UnderlineIcon size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Tachado">
                    <Strikethrough size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Código inline">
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
                <ToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} title="Bloque de código">
                    <Code2 size={14} />
                </ToolbarButton>

                <Divider />

                <ToolbarButton onClick={setLink} active={editor.isActive('link')} title="Insertar enlace">
                    <LinkIcon size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={insertImage} title="Insertar imagen">
                    <ImageIcon size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={insertTable} title="Insertar tabla">
                    <TableIcon size={14} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Línea horizontal">
                    <Minus size={14} />
                </ToolbarButton>

                <Divider />

                <ToolbarButton onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} title="Limpiar formato">
                    <RemoveFormatting size={14} />
                </ToolbarButton>

                {editor.isActive('table') && (
                    <>
                        <Divider />
                        <ToolbarButton onClick={() => editor.chain().focus().addColumnAfter().run()} title="Añadir columna">
                            <Plus size={14} />
                        </ToolbarButton>
                        <ToolbarButton onClick={() => editor.chain().focus().deleteColumn().run()} title="Eliminar columna">
                            <Minus size={14} />
                        </ToolbarButton>
                        <ToolbarButton onClick={() => editor.chain().focus().addRowAfter().run()} title="Añadir fila">
                            <span className="text-xs font-bold">+F</span>
                        </ToolbarButton>
                        <ToolbarButton onClick={() => editor.chain().focus().deleteRow().run()} title="Eliminar fila">
                            <span className="text-xs font-bold">-F</span>
                        </ToolbarButton>
                        <ToolbarButton onClick={() => editor.chain().focus().deleteTable().run()} title="Eliminar tabla">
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
                    /* Prose styles */
                    .tiptap { color: inherit; }
                    .tiptap h1 { font-size: 2rem; font-weight: 700; margin: 1rem 0 0.5rem; }
                    .tiptap h2 { font-size: 1.5rem; font-weight: 700; margin: 1rem 0 0.5rem; }
                    .tiptap h3 { font-size: 1.25rem; font-weight: 600; margin: 0.75rem 0 0.4rem; }
                    .tiptap h4 { font-size: 1.1rem; font-weight: 600; margin: 0.75rem 0 0.4rem; }
                    .tiptap h5 { font-size: 1rem; font-weight: 600; margin: 0.5rem 0 0.3rem; }
                    .tiptap h6 { font-size: 0.9rem; font-weight: 600; margin: 0.5rem 0 0.3rem; }
                    .tiptap p  { margin: 0.5rem 0; line-height: 1.75; }
                    .tiptap ul { list-style: disc;    padding-left: 1.5rem; margin: 0.5rem 0; }
                    .tiptap ol { list-style: decimal; padding-left: 1.5rem; margin: 0.5rem 0; }
                    .tiptap li { margin: 0.25rem 0; }
                    .tiptap blockquote {
                        border-left: 4px solid #8B5CF6;
                        margin: 1rem 0;
                        padding: 0.5rem 1rem;
                        background: #f5f3ff;
                        border-radius: 0 0.375rem 0.375rem 0;
                        font-style: italic;
                        color: #4c1d95;
                    }
                    .dark .tiptap blockquote { background: #1e1b4b; color: #c4b5fd; }
                    .tiptap code {
                        background: #f1f5f9;
                        color: #7c3aed;
                        padding: 0.1em 0.35em;
                        border-radius: 0.25rem;
                        font-size: 0.875em;
                        font-family: 'Fira Code', monospace;
                    }
                    .dark .tiptap code { background: #1e293b; color: #a78bfa; }
                    .tiptap pre {
                        background: #0f172a;
                        color: #e2e8f0;
                        padding: 1rem 1.25rem;
                        border-radius: 0.5rem;
                        overflow-x: auto;
                        margin: 1rem 0;
                        font-family: 'Fira Code', monospace;
                        font-size: 0.875rem;
                        line-height: 1.6;
                    }
                    .tiptap pre code { background: none; color: inherit; padding: 0; }
                    .tiptap a { color: #7c3aed; text-decoration: underline; }
                    .tiptap a:hover { color: #5b21b6; }
                    .tiptap img { max-width: 100%; border-radius: 0.5rem; margin: 0.75rem 0; }
                    .tiptap hr { border: none; border-top: 2px solid #e2e8f0; margin: 1.5rem 0; }
                    .dark .tiptap hr { border-top-color: #334155; }
                    /* Tables */
                    .tiptap table {
                        border-collapse: collapse;
                        width: 100%;
                        margin: 1rem 0;
                        overflow: hidden;
                        border-radius: 0.5rem;
                        border: 1px solid #e2e8f0;
                    }
                    .dark .tiptap table { border-color: #334155; }
                    .tiptap th {
                        background: #f8fafc;
                        font-weight: 700;
                        padding: 0.6rem 1rem;
                        border: 1px solid #e2e8f0;
                        text-align: left;
                    }
                    .dark .tiptap th { background: #1e293b; border-color: #334155; }
                    .tiptap td {
                        padding: 0.5rem 1rem;
                        border: 1px solid #e2e8f0;
                    }
                    .dark .tiptap td { border-color: #334155; }
                    .tiptap .selectedCell { background: #ede9fe; }
                    .dark .tiptap .selectedCell { background: #2e1065; }
                `}</style>
                <EditorContent editor={editor} />
            </div>

            <div className="flex justify-end px-4 py-1.5 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
                {editor.storage.characterCount
                    ? `${editor.storage.characterCount.words?.()} palabras · ${editor.storage.characterCount.characters?.()} caracteres`
                    : `${editor.getText().trim().split(/\s+/).filter(Boolean).length} palabras`
                }
            </div>
        </div>
    );
}