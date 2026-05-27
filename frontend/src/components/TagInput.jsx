import React, { useState, useRef } from 'react'
import { FaHashtag, FaTimes } from 'react-icons/fa'
import { useTranslation } from 'react-i18next'

const TagInput = ({ value = [], onChange, maxTags = 10, disabled = false }) => {
    const [inputValue, setInputValue] = useState('')
    const [isFocused, setIsFocused] = useState(false)
    const inputRef = useRef(null)
    const { t } = useTranslation()

    const normalizeTag = (raw) =>
        raw.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-áéíóúüñ]/g, '')

    const addTag = (raw) => {
        const tag = normalizeTag(raw)
        if (!tag || value.includes(tag) || value.length >= maxTags) return
        onChange([...value, tag])
        setInputValue('')
    }

    const removeTag = (index) => {
        onChange(value.filter((_, i) => i !== index))
    }

    const handleKeyDown = (e) => {
        if (['Enter', ',', 'Tab'].includes(e.key)) {
            e.preventDefault()
            addTag(inputValue)
        } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
            removeTag(value.length - 1)
        }
    }

    const handlePaste = (e) => {
        e.preventDefault()
        const pasted = e.clipboardData.getData('text')
        const parts = pasted.split(/[\n,;]+/).map((p) => p.trim()).filter(Boolean)
        const newTags = [...value]
        for (const part of parts) {
            const tag = normalizeTag(part)
            if (tag && !newTags.includes(tag) && newTags.length < maxTags) {
                newTags.push(tag)
            }
        }
        onChange(newTags)
    }

    const canAdd = value.length < maxTags && !disabled

    return (
        <div
            className={`
                min-h-10 w-full rounded-md border px-2.5 py-1.5 transition-[color,box-shadow]
                flex flex-wrap gap-1.5 items-center cursor-text
                ${isFocused
                    ? 'border-ring ring-3 ring-ring/50'
                    : 'border-input'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                bg-transparent dark:bg-input/30
            `}
            onClick={() => !disabled && inputRef.current?.focus()}
        >
            {value.map((tag, i) => (
                <span
                    key={tag}
                    className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-violet-100 text-violet-700 border border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-700/50'
                >
                    <FaHashtag size={8} className='opacity-60' />
                    {tag}
                    {!disabled && (
                        <button
                            type='button'
                            onClick={(e) => { e.stopPropagation(); removeTag(i) }}
                            className='ml-0.5 hover:text-red-500 dark:hover:text-red-400 transition-colors'
                            aria-label={`Eliminar tag ${tag}`}
                        >
                            <FaTimes size={9} />
                        </button>
                    )}
                </span>
            ))}

            {canAdd && (
                <input
                    ref={inputRef}
                    type='text'
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => {
                        setIsFocused(false)
                        if (inputValue.trim()) addTag(inputValue)
                    }}
                    placeholder={value.length === 0 ? t('tags.placeholder') : ''}
                    className='flex-1 min-w-24 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground dark:text-slate-100 dark:placeholder:text-slate-400'
                    disabled={disabled}
                />
            )}

            {!canAdd && value.length >= maxTags && (
                <span className='text-xs text-muted-foreground dark:text-slate-500 ml-1'>
                    máx. {maxTags}
                </span>
            )}
        </div>
    )
}

export default TagInput