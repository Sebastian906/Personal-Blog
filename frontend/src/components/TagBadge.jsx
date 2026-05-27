import React from 'react'
import { Link } from 'react-router-dom'
import { RouteBlogByTag } from '@/helpers/RouteName'
import { FaHashtag } from 'react-icons/fa6'

const TagBadge = ({
    tag,
    rawTag,
    onClick,
    size = 'sm',
    variant = 'default',
    asButton = false,
}) => {
    const urlTag = rawTag ?? tag

    const sizeClasses = {
        sm: 'px-2 py-0.5 text-xs gap-0.5',
        md: 'px-3 py-1 text-sm gap-1',
    }

    const variantClasses = {
        default:
            'bg-violet-100 text-violet-700 hover:bg-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:hover:bg-violet-800/50 border border-violet-200 dark:border-violet-700/50',
        outline:
            'bg-transparent text-violet-600 border border-violet-300 hover:bg-violet-50 dark:text-violet-400 dark:border-violet-600 dark:hover:bg-violet-900/20',
        solid:
            'bg-violet-600 text-white hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600 border border-transparent',
    }

    const base = `inline-flex items-center font-medium rounded-full transition-colors cursor-pointer select-none ${sizeClasses[size]} ${variantClasses[variant]}`

    const content = (
        <>
            <FaHashtag className='opacity-60 shrink-0' size={size === 'sm' ? 9 : 11} />
            <span>{tag}</span>
        </>
    )

    if (asButton) {
        return (
            <button type='button' onClick={onClick} className={base}>
                {content}
            </button>
        )
    }

    return (
        <Link
            to={RouteBlogByTag(urlTag)}
            onClick={onClick}
            className={base}
        >
            {content}
        </Link>
    )
}

export default TagBadge