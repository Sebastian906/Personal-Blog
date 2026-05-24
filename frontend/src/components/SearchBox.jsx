import React, { useState } from 'react'
import { Input } from './ui/input'
import { useNavigate } from 'react-router-dom'
import { RouteSearch } from '@/helpers/RouteName'
import { useTranslation } from 'react-i18next'

const SearchBox = () => {

    const navigate = useNavigate()
    const [query, setQuery] = useState('')
    const { t } = useTranslation()

    const handleSubmit = (e) => {
        e.preventDefault()
        navigate(RouteSearch(query))
    }

    return (
        <form onSubmit={handleSubmit}>
            <Input
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('common.search')}
                className='h-9 rounded-full bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 px-6 border-0'
            />
        </form>
    )
}

export default SearchBox