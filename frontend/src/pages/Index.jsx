import BlogCard from '@/components/BlogCard'
import Loading from '@/components/Loading'
import { getEnv } from '@/helpers/getEnv'
import { useFetch } from '@/hooks/useFetch'
import React, { useState } from 'react'
import { FaRegCalendarAlt } from 'react-icons/fa'
import { FaHeart } from 'react-icons/fa'

const SORT_OPTIONS = [
    { value: 'recent', label: 'Más recientes', icon: FaRegCalendarAlt, endpoint: '/blogs/all' },
    { value: 'likes', label: 'Más populares', icon: FaHeart, endpoint: '/blogs/all-by-likes' },
]

const Index = () => {
    const [sortBy, setSortBy] = useState('recent')

    const activeOption = SORT_OPTIONS.find(o => o.value === sortBy)

    const { data: blogData, loading } = useFetch(`${getEnv('VITE_BASE_API_URL')}${activeOption.endpoint}`,
        { method: 'GET', credentials: 'include' },
        [sortBy],
    )

    return (
        <div>
            {/* Selector de orden */}
            <div className='flex items-center gap-2 mb-6'>
                {SORT_OPTIONS.map(({ value, label, icon: Icon }) => (
                    <button
                        key={value}
                        type='button'
                        onClick={() => setSortBy(value)}
                        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors
                            ${sortBy === value
                                ? 'bg-violet-600 text-white border-violet-600'
                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-violet-400 dark:hover:border-violet-500'
                            }`}
                    >
                        <Icon size={13} />
                        {label}
                    </button>
                ))}
            </div>

            {loading
                ? <Loading />
                : (
                    <div className='grid md:grid-cols-3 sm:grid-cols-1 grid-cols-1 gap-10'>
                        {blogData?.blogs?.length > 0
                            ? blogData.blogs.map(blog => <BlogCard key={blog._id} props={blog} />)
                            : <div className='dark:text-slate-100'>Datos no encontrados.</div>
                        }
                    </div>
                )
            }
        </div>
    )
}

export default Index