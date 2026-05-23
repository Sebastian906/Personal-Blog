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

const BlogCard = ({ props }) => {

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const getInitials = (name) => {
        return name
            ?.split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2) || 'U'
    }

    return (
        <Card className='pt-5 hover:shadow-lg transition-shadow bg-slate-100 dark:bg-slate-800 dark:ring-slate-700'>
            <CardContent>
                <div className='flex items-center justify-between mb-2'>
                    <Link
                        to={RouteAuthorProfile(props.author?._id)}
                        onClick={(e) => e.stopPropagation()}
                        className='flex items-center gap-2 group'
                        title={`Ver perfil de ${props.author?.name}`}
                    >
                        <Avatar>
                            <AvatarImage src={props.author?.avatar || userIcon} alt={props.author?.name} />
                            <AvatarFallback>{getInitials(props.author?.name)}</AvatarFallback>
                        </Avatar>
                        <span className='font-medium dark:text-slate-100
                            group-hover:text-violet-700 dark:group-hover:text-violet-400
                            transition-colors'>
                            {props.author?.name}
                        </span>
                    </Link>
                    {props.author?.role === 'admin' &&
                        <Badge className='bg-violet-500 text-white hover:bg-violet-600'>Admin</Badge>
                    }
                </div>
                <Link to={RouteBlogDetails(props.category.slug, props.slug)}>
                    <div className='my-2'>
                        <img src={props.featuredImage} className='rounded w-full h-48 object-cover' />
                    </div>
                    <div>
                        <p className='flex items-center gap-2 mb-2 text-sm text-gray-500 dark:text-slate-400'>
                            <FaRegCalendarAlt />
                            <span>{formatDate(props.createdAt)}</span>
                        </p>
                        <h2 className='text-2xl font-bold line-clamp-2 dark:text-slate-100 cursor-pointer'>
                            {props.title}
                        </h2>
                    </div>
                    <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400'>
                        <span>{moment(props.createdAt).format('DD/MM/YYYY')}</span>
                        <span aria-hidden>·</span>
                        <span className='flex items-center gap-1'>
                            <MdOutlineTimer size={13} />
                            {getReadingTime(props.blogContent)}
                        </span>
                    </div>
                </Link>
            </CardContent>
        </Card>
    )
}

export default BlogCard