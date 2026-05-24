import { getEnv } from '@/helpers/getEnv'
import { useFetch } from '@/hooks/useFetch'
import { useBlogTitle } from '@/hooks/useBlogTitle'
import React from 'react'
import { Link } from 'react-router-dom'
import { RouteBlogDetails } from '@/helpers/RouteName'
import { useTranslation } from 'react-i18next'

const RelatedBlogItem = ({ blog, category }) => {
    const title = useBlogTitle(blog._id, blog.title)
    return (
        <Link to={RouteBlogDetails(category, blog.slug)}>
            <div className='flex items-center gap-2 mb-3 hover:opacity-80 transition-opacity'>
                <img
                    className='w-25 h-17.5 object-cover rounded-md'
                    src={blog.featuredImage}
                    alt={title}
                />
                <h4 className='line-clamp-2 text-lg font-semibold dark:text-slate-100'>{title}</h4>
            </div>
        </Link>
    )
}

const RelatedBlog = ({ props }) => {
    const { t } = useTranslation()

    const { data, loading } = useFetch(
        `${getEnv('VITE_BASE_API_URL')}/blogs/get-related-blogs/${props.category}/${props.currentBlog}`,
        { method: 'GET', credentials: 'include' },
        [props.category, props.currentBlog],
    )

    if (loading || !props.category) return null

    return (
        <div>
            <h2 className='text-2xl font-bold mb-5 dark:text-slate-100'>
                {t('blog.relatedBlogs')}
            </h2>
            <div>
                {data?.relatedBlog?.length > 0
                    ? data.relatedBlog.map(blog => (
                        <RelatedBlogItem
                            key={blog._id}
                            blog={blog}
                            category={props.category}
                        />
                    ))
                    : (
                        <p className='text-gray-500 dark:text-slate-400 text-sm'>
                            {t('blog.noRelated')}
                        </p>
                    )}
            </div>
        </div>
    )
}

export default RelatedBlog