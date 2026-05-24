import React from 'react'
import { useLanguageStore } from '@/store/useLanguageStore'
import { useTranslation } from 'react-i18next'

const LanguageToggle = () => {
    const lang = useLanguageStore((state) => state.lang)
    const toggleLang = useLanguageStore((state) => state.toggleLang)
    const { t } = useTranslation()

    return (
        <button
            type="button"
            onClick={toggleLang}
            aria-label={t('language.toggle')}
            title={t('language.toggle')}
            className="flex items-center justify-center min-w-9 h-9 px-2 rounded-full
        border border-border bg-transparent
        hover:bg-slate-200 dark:hover:bg-slate-700
        transition-colors text-sm font-semibold
        text-foreground dark:text-slate-100
        select-none"
        >
            {t('language.current')}
        </button>
    )
}

export default LanguageToggle