import React from 'react'
import { useParams } from 'react-router-dom'
import { useFetch } from '@/hooks/useFetch'
import { getEnv } from '@/helpers/getEnv'
import BlogCard from '@/components/BlogCard'
import Loading from '@/components/Loading'
import { FaHashtag } from 'react-icons/fa6'
import { useTranslation } from 'react-i18next'

const BlogByTag = () => {
    const { tag } = useParams()
    const { t } = useTranslation()

    const decodedTag = decodeURIComponent(tag ?? '')

    const { data, loading } = useFetch(`${getEnv('VITE_BASE_API_URL')}/blogs/by-tag/${encodeURIComponent(decodedTag)}`,
        { method: 'GET', credentials: 'include' },
        [decodedTag],
    )

    if (loading) return <Loading />

    return (
        <>
            <div className='flex items-center gap-3 text-2xl font-bold text-violet-700 dark:text-violet-400 border-b dark:border-slate-700 pb-3 mb-5'>
                <FaHashtag size={24} />
                <h4>
                    {t('tags.byTag')}{' '}
                    <span className='font-normal text-slate-600 dark:text-slate-300'>{decodedTag}</span>
                </h4>
            </div>
            <div className='grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-10'>
                {data?.blogs?.length > 0
                    ? data.blogs.map(blog => <BlogCard key={blog._id} props={blog} />)
                    : (
                        <div className='col-span-3 text-slate-500 dark:text-slate-400'>
                            {t('tags.notFound')}
                        </div>
                    )
                }
            </div>
        </>
    )
}

export default BlogByTag