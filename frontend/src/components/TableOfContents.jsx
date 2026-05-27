import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decode } from 'entities'
import { LuListTree } from 'react-icons/lu'

export function parseHeadings(html) {
    if (!html || typeof document === 'undefined') return { headings: [], patchedHtml: html }

    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const nodes = doc.querySelectorAll('h1, h2, h3, h4, h5, h6')

    const slugMap = {}

    const headings = Array.from(nodes).map((node) => {
        const tag = node.tagName.toLowerCase()
        const level = parseInt(tag[1], 10)
        const text = node.textContent.trim()

        let slug = text
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
            .slice(0, 60) || `heading-${level}`

        if (slugMap[slug] !== undefined) {
            slugMap[slug]++
            slug = `${slug}-${slugMap[slug]}`
        } else {
            slugMap[slug] = 0
        }

        node.setAttribute('id', slug)

        return { id: slug, level, text, tag }
    })

    const patchedHtml = doc.body.innerHTML

    if (headings.length === 0 && typeof html === 'string' && html.includes('&lt;')) {
        try {
            const decoded = decode(html)
            const reparsed = parser.parseFromString(decoded, 'text/html')
            const reNodes = reparsed.querySelectorAll('h1, h2, h3, h4, h5, h6')
            if (reNodes.length > 0) {
                const slugMap = {}
                const newHeadings = Array.from(reNodes).map((node) => {
                    const tag = node.tagName.toLowerCase()
                    const level = parseInt(tag[1], 10)
                    const text = node.textContent.trim()

                    let slug = text
                        .toLowerCase()
                        .replace(/[^\w\s-]/g, '')
                        .trim()
                        .replace(/\s+/g, '-')
                        .slice(0, 60) || `heading-${level}`

                    if (slugMap[slug] !== undefined) {
                        slugMap[slug]++
                        slug = `${slug}-${slugMap[slug]}`
                    } else {
                        slugMap[slug] = 0
                    }

                    node.setAttribute('id', slug)

                    return { id: slug, level, text, tag }
                })
                return { headings: newHeadings, patchedHtml: reparsed.body.innerHTML }
            }
        } catch (e) {
            // ignore and return original
        }
    }

    return { headings, patchedHtml }
}

const LEVEL_STYLES = {
    1: 'font-semibold text-slate-800 dark:text-slate-100',
    2: 'pl-3 text-slate-700 dark:text-slate-200',
    3: 'pl-6 text-slate-600 dark:text-slate-300 text-xs',
    4: 'pl-9 text-slate-500 dark:text-slate-400 text-xs',
    5: 'pl-12 text-slate-500 dark:text-slate-400 text-xs',
    6: 'pl-12 text-slate-500 dark:text-slate-400 text-xs',
}

const LEVEL_INDICATOR = {
    1: 'bg-violet-500',
    2: 'bg-violet-400',
    3: 'bg-violet-300',
    4: 'bg-violet-200',
    5: 'bg-violet-200',
    6: 'bg-violet-200',
}

const TableOfContents = ({ headings, contentRef }) => {
    const { t } = useTranslation()
    const [activeId, setActiveId] = useState(null)
    const [isCollapsed, setIsCollapsed] = useState(false)
    const observerRef = useRef(null)

    useEffect(() => {
        if (!headings.length) return

        const handleIntersect = (entries) => {
            // Find the topmost visible heading
            const visible = entries
                .filter((e) => e.isIntersecting)
                .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

            if (visible.length > 0) {
                setActiveId(visible[0].target.id)
            }
        }

        observerRef.current = new IntersectionObserver(handleIntersect, {
            rootMargin: '-64px 0px -60% 0px',
            threshold: 0,
        })

        headings.forEach(({ id }) => {
            const el = document.getElementById(id)
            if (el) observerRef.current.observe(el)
        })

        return () => observerRef.current?.disconnect()
    }, [headings])

    const handleClick = (id) => {
        const el = document.getElementById(id)
        if (!el) return
        const y = el.getBoundingClientRect().top + window.scrollY - 80
        window.scrollTo({ top: y, behavior: 'smooth' })
        setActiveId(id)
    }

    if (!headings.length) return null

    return (
        <div className='border dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800/60 overflow-hidden shadow-sm mb-4'>
            <button
                type='button'
                onClick={() => setIsCollapsed((p) => !p)}
                className='w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors'
                aria-expanded={!isCollapsed}
            >
                <span className='flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 select-none'>
                    <LuListTree size={15} className='text-violet-500 shrink-0' />
                    {t('toc.title', 'Tabla de contenidos')}
                </span>
                <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='14'
                    height='14'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2.5'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    className={`text-slate-400 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`}
                >
                    <path d='M6 9l6 6 6-6' />
                </svg>
            </button>
            <div
                className={`transition-all duration-300 overflow-hidden ${isCollapsed ? 'max-h-0' : 'max-h-100'}`}
            >
                <nav
                    aria-label={t('toc.nav', 'Contenidos del artículo')}
                    className='overflow-y-auto max-h-95 py-2 px-3 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600'
                >
                    <ol className='flex flex-col gap-0.5'>
                        {headings.map(({ id, level, text }) => {
                            const isActive = activeId === id
                            return (
                                <li key={id}>
                                    <button
                                        type='button'
                                        onClick={() => handleClick(id)}
                                        title={text}
                                        className={`
                                            group w-full text-left flex items-start gap-2 py-1 pr-2 rounded
                                            text-[13px] leading-snug transition-all duration-150
                                            ${LEVEL_STYLES[level] ?? LEVEL_STYLES[3]}
                                            ${isActive
                                                ? 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20'
                                                : 'hover:text-violet-600 dark:hover:text-violet-400 hover:bg-slate-50 dark:hover:bg-slate-700/40'
                                            }
                                        `}
                                    >
                                        <span
                                            className={`
                                                mt-1.25 shrink-0 w-1.5 h-1.5 rounded-full transition-all duration-200
                                                ${isActive
                                                    ? `${LEVEL_INDICATOR[level] ?? 'bg-violet-400'} scale-125`
                                                    : 'bg-slate-300 dark:bg-slate-600 group-hover:bg-violet-300 dark:group-hover:bg-violet-500'
                                                }
                                            `}
                                        />
                                        <span className='line-clamp-2'>{text}</span>
                                    </button>
                                </li>
                            )
                        })}
                    </ol>
                </nav>
            </div>
        </div>
    )
}

export default TableOfContents