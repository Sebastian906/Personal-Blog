import React from 'react'
import { useTranslation } from 'react-i18next'

const Footer = () => {
    const { t } = useTranslation()
    return (
        <div className='text-sm text-center bg-slate-200 dark:bg-slate-800 dark:text-slate-300 py-4'>
            @2026 Blog{' '}
            <a href="https://github.com/Sebastian906" className='font-bold dark:text-slate-100'>
                Sebastián Salazar
            </a>
            . {t('footer.rights')}
        </div>
    )
}

export default Footer