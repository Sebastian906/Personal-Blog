import React, { useMemo, useState } from 'react'
import { getEnv } from '@/helpers/getEnv'
import { useFetch } from '@/hooks/useFetch'
import { RouteBlogDetails, RouteBlogByCategory } from '@/helpers/RouteName'
import { Link } from 'react-router-dom'
import { resolveIcon } from '@/helpers/resolveIcon'
import { getReadingTime } from '@/helpers/readingTime'
import { MdOutlineTimer } from 'react-icons/md'
import moment from 'moment'
import Loading from '@/components/Loading'
import { useTranslation } from 'react-i18next'

const AuthorBlogList = ({ authorId }) => {
    const [activeCategory, setActiveCategory] = useState('all')
    const { t } = useTranslation()

    const url = `${getEnv('VITE_BASE_API_URL')}/blogs/by-author/${authorId}`
    const { data, loading, error } = useFetch(url,
        { method: 'GET', credentials: 'include' },
        [authorId],
    )

    const blogs = useMemo(() => {
        if (!data) return []
        if (Array.isArray(data)) return data
        if (Array.isArray(data.blogs)) return data.blogs
        if (Array.isArray(data.data)) return data.data
        if (Array.isArray(data.result)) return data.result
        return []
    }, [data])

    const grouped = useMemo(() => {
        if (!blogs?.length) return {}
        return blogs.reduce((acc, blog) => {
            const catSlug = blog.category?.slug ?? 'sin-categoria'
            if (!acc[catSlug]) {
                acc[catSlug] = {
                    meta: blog.category ?? { slug: 'sin-categoria', name: 'Sin categoría' },
                    blogs: [],
                }
            }
            acc[catSlug].blogs.push(blog)
            return acc
        }, {})
    }, [blogs])

    const categoryKeys = Object.keys(grouped)
    const visibleGroups = activeCategory === 'all'
        ? categoryKeys
        : categoryKeys.filter(k => k === activeCategory)

    if (loading) return <Loading />
    if (error) return (
        <p className='text-sm text-red-500 dark:text-red-400'>
            {t('author.errorBlogs')}
        </p>
    )
    if (!blogs?.length) return (
        <p className='text-sm text-gray-500 dark:text-slate-400'>
            {t('author.noBlogs')}
        </p>
    )

    return (
        <div>
            <div className='flex flex-wrap gap-2 mb-6'>
                <CategoryChip
                    label={t('common.all')}
                    active={activeCategory === 'all'}
                    onClick={() => setActiveCategory('all')}
                />
                {categoryKeys.map(key => (
                    <CategoryChip
                        key={key}
                        label={t(`category.slugs.${grouped[key].meta.slug}`, grouped[key].meta.name)}
                        icon={grouped[key].meta.icon}
                        active={activeCategory === key}
                        onClick={() => setActiveCategory(key)}
                    />
                ))}
            </div>
            <div className='flex flex-col gap-10'>
                {visibleGroups.map(key => (
                    <div key={key}>
                        <Link
                            to={RouteBlogByCategory(grouped[key].meta.slug)}
                            className='flex items-center gap-2 text-lg font-bold mb-4 text-violet-700 dark:text-violet-400 hover:text-violet-900 dark:hover:text-violet-300 border-b dark:border-slate-700 pb-2 transition-colors'
                        >
                            {resolveIcon(grouped[key].meta.icon, { size: 20 })}
                            {t(`category.slugs.${grouped[key].meta.slug}`, grouped[key].meta.name)}
                            <span className='text-sm font-normal text-gray-500 dark:text-slate-400 ml-1'>
                                ({grouped[key].blogs.length})
                            </span>
                        </Link>
                        <div className='flex flex-col gap-3'>
                            {grouped[key].blogs.map(blog => (
                                <BlogRow key={blog._id} blog={blog} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

const CategoryChip = ({ label, icon, active, onClick }) => (
    <button
        type='button'
        onClick={onClick}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border transition-colors ${active
                ? 'bg-violet-600 text-white border-violet-600'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-violet-400 dark:hover:border-violet-500'
            }`}
    >
        {icon && resolveIcon(icon, { size: 13 })}
        {label}
    </button>
)

const BlogRow = ({ blog }) => {
    const { t } = useTranslation()
    return (
        <Link
            to={RouteBlogDetails(blog.category?.slug, blog.slug)}
            className='flex items-center gap-4 group rounded-lg p-3
        hover:bg-slate-200 dark:hover:bg-slate-700/60 transition-colors'
        >
            <img
                src={blog.featuredImage}
                alt={blog.title}
                className='w-20 h-14 object-cover rounded-md shrink-0'
            />
            <div className='flex-1 min-w-0'>
                <h4 className='font-semibold text-sm line-clamp-2 dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors'>
                    {blog.title}
                </h4>
                <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400 mt-1'>
                    <span>{moment(blog.createdAt).format('DD/MM/YYYY')}</span>
                    <span aria-hidden>·</span>
                    <span className='flex items-center gap-1'>
                        <MdOutlineTimer size={12} />
                        {getReadingTime(blog.blogContent, t('blog.readingTime'))}
                    </span>
                </div>
            </div>
        </Link>
    )
}

export default AuthorBlogList
