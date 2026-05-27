import React from 'react'
import { Card, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar'
import { FaRegCalendarAlt } from 'react-icons/fa'
import { MdOutlineTimer } from 'react-icons/md'
import userIcon from '@/assets/images/user.png'
import { Link } from 'react-router-dom'
import moment from 'moment'
import { RouteBlogDetails, RouteAuthorProfile } from '@/helpers/RouteName'
import { getReadingTime } from '@/helpers/readingTime'
import { useTranslation } from 'react-i18next'
import { useBlogTitle } from '@/hooks/useBlogTitle'
import { useBlogTags } from '@/hooks/useBlogTags'
import TagBadge from './TagBadge'

const BlogCard = ({ props }) => {
    const { t } = useTranslation()
    const title = useBlogTitle(props._id, props.title)
    const tags = useBlogTags(props._id, props.tags ?? [])

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('es-ES', {
            year: 'numeric', month: 'long', day: 'numeric',
        })

    const getInitials = (name) =>
        name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U'

    return (
        <Card className='pt-5 hover:shadow-lg transition-shadow bg-slate-100 dark:bg-slate-800 dark:ring-slate-700'>
            <CardContent>
                <div className='flex items-center justify-between mb-2'>
                    <Link
                        to={RouteAuthorProfile(props.author?._id)}
                        onClick={(e) => e.stopPropagation()}
                        className='flex items-center gap-2 group'
                        title={`${t('author.publications')} ${props.author?.name}`}
                    >
                        <Avatar>
                            <AvatarImage src={props.author?.avatar || userIcon} alt={props.author?.name} />
                            <AvatarFallback>{getInitials(props.author?.name)}</AvatarFallback>
                        </Avatar>
                        <span className='font-medium dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors'>
                            {props.author?.name}
                        </span>
                    </Link>
                    {props.author?.role === 'admin' && (
                        <Badge className='bg-violet-500 text-white hover:bg-violet-600'>
                            {t('users.admin')}
                        </Badge>
                    )}
                </div>
                <Link to={RouteBlogDetails(props.category.slug, props.slug)}>
                    <div className='my-2'>
                        <img src={props.featuredImage} className='rounded w-full h-48 object-cover' alt={title} />
                    </div>
                    <div>
                        <p className='flex items-center gap-2 mb-2 text-sm text-gray-500 dark:text-slate-400'>
                            <FaRegCalendarAlt />
                            <span>{formatDate(props.createdAt)}</span>
                        </p>
                        <h2 className='text-2xl font-bold line-clamp-2 dark:text-slate-100 cursor-pointer'>
                            {title}
                        </h2>
                    </div>
                    <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400 mt-1'>
                        <span>{moment(props.createdAt).format('DD/MM/YYYY')}</span>
                        <span aria-hidden>·</span>
                        <span className='flex items-center gap-1'>
                            <MdOutlineTimer size={13} />
                            {getReadingTime(props.blogContent, t('blog.readingTime'))}
                        </span>
                    </div>
                </Link>
                {tags.length > 0 && (
                    <div className='flex flex-wrap gap-1.5 mt-3 pt-3 border-t dark:border-slate-700'>
                        {tags.slice(0, 4).map((tag, i) => (
                            <TagBadge
                                key={props.tags?.[i] ?? tag}
                                tag={tag}
                                rawTag={props.tags?.[i] ?? tag}
                                size='sm'
                            />
                        ))}
                        {tags.length > 4 && (
                            <span className='text-xs text-slate-400 dark:text-slate-500 self-center'>
                                +{tags.length - 4}
                            </span>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default BlogCard