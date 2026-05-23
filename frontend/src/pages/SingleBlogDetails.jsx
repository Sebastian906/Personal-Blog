import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getEnv } from '@/helpers/getEnv'
import { useFetch } from '@/hooks/useFetch'
import React, { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { decode } from 'entities'
import Loading from '@/components/Loading'
import Comment from '@/components/Comment'
import CommentCount from '@/components/CommentCount'
import moment from 'moment'
import LikeCount from '@/components/LikeCount'
import RelatedBlog from '@/components/RelatedBlog'
import { useUserStore } from '@/store/useUserStore'
import { RouteEditBlog, RouteBlogByCategory, RouteAuthorProfile } from '@/helpers/RouteName'
import { FiEdit } from 'react-icons/fi'
import { MdOutlineTimer, MdIosShare } from 'react-icons/md'
import { FaXTwitter, FaFacebook, FaLinkedin, FaWhatsapp, FaLink } from 'react-icons/fa6'
import NotFound from '@/components/NotFound'
import Breadcrumb from '@/components/Breadcrumb'
import { getReadingTime } from '@/helpers/readingTime'
import { showToast } from '@/helpers/showToast'
import 'katex/dist/katex.min.css'

const SHARE_NETWORKS = [
    {
        key: 'twitter',
        label: 'Compartir en X (Twitter)',
        icon: FaXTwitter,
        color: 'hover:text-black dark:hover:text-white',
        buildUrl: (url, title) =>
            `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    },
    {
        key: 'facebook',
        label: 'Compartir en Facebook',
        icon: FaFacebook,
        color: 'hover:text-blue-600',
        buildUrl: (url) =>
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
        key: 'linkedin',
        label: 'Compartir en LinkedIn',
        icon: FaLinkedin,
        color: 'hover:text-blue-500',
        buildUrl: (url, title) =>
            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
    },
    {
        key: 'whatsapp',
        label: 'Compartir en WhatsApp',
        icon: FaWhatsapp,
        color: 'hover:text-green-500',
        buildUrl: (url, title) =>
            `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    },
]

const ShareButtons = ({ url, title }) => {
    const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share

    const handleNativeShare = useCallback(async () => {
        try {
            await navigator.share({ title, url })
        } catch (err) {
            if (err?.name !== 'AbortError') {
                showToast('error', 'No se pudo abrir el diálogo para compartir.')
            }
        }
    }, [url, title])

    const handleCopyLink = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(url)
            showToast('success', 'Enlace copiado al portapapeles.')
        } catch {
            showToast('error', 'No se pudo copiar el enlace.')
        }
    }, [url])

    const openPopup = useCallback((shareUrl) => {
        window.open(shareUrl, '_blank', 'width=600,height=480,noopener,noreferrer')
    }, [])

    return (
        <div className='flex items-center gap-1 flex-wrap'>
            <span className='text-xs text-slate-500 dark:text-slate-400 mr-1 select-none'>
                Compartir:
            </span>
            {SHARE_NETWORKS.map(({ key, label, icon: Icon, color, buildUrl }) => (
                <button
                    key={key}
                    type='button'
                    title={label}
                    aria-label={label}
                    onClick={() => openPopup(buildUrl(url, title))}
                    className={`flex items-center justify-center w-8 h-8 rounded-full
                        text-slate-400 dark:text-slate-500 transition-colors
                        hover:bg-slate-100 dark:hover:bg-slate-700 ${color}`}
                >
                    <Icon size={16} />
                </button>
            ))}
            {canNativeShare && (
                <button
                    type='button'
                    title='Compartir...'
                    aria-label='Compartir mediante el sistema operativo'
                    onClick={handleNativeShare}
                    className='flex items-center justify-center w-8 h-8 rounded-full
                        text-slate-400 dark:text-slate-500 transition-colors
                        hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-violet-500'
                >
                    <MdIosShare size={18} />
                </button>
            )}
            <button
                type='button'
                title='Copiar enlace'
                aria-label='Copiar enlace al portapapeles'
                onClick={handleCopyLink}
                className='flex items-center justify-center w-8 h-8 rounded-full
                    text-slate-400 dark:text-slate-500 transition-colors
                    hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-violet-500'
            >
                <FaLink size={14} />
            </button>
        </div>
    )
}

const SingleBlogDetails = () => {
    const { category, slug } = useParams()
    const currentUser = useUserStore((state) => state.user)

    const { data, loading, error } = useFetch(
        `${getEnv('VITE_BASE_API_URL')}/blogs/get-blog/${slug}`,
        { method: 'GET', credentials: 'include' },
        [slug, category],
    )

    if (loading) return <Loading />
    if (error || !data?.blog) return <NotFound />

    const isAuthor = currentUser?._id && data?.blog?.author?._id === currentUser._id
    const articleUrl = window.location.href

    const breadcrumbItems = [
        {
            label: data.blog.category?.name ?? category,
            href: RouteBlogByCategory(data.blog.category?.slug ?? category),
        },
        { label: data.blog.title },
    ]

    return (
        <div className='md:flex-nowrap flex-wrap flex justify-between gap-20'>
            {data?.blog && (
                <>
                    <div className='border dark:border-slate-700 rounded md:w-[70%] w-full p-5 dark:bg-slate-800'>
                        <Breadcrumb items={breadcrumbItems} />
                        <h1 className='text-2xl font-bold mb-5 dark:text-slate-100'>{data.blog.title}</h1>
                        <div className='flex justify-between items-center'>
                            <div className='flex items-center gap-5'>
                                <Link
                                    to={RouteAuthorProfile(data.blog.author?._id)}
                                    title={`Ver perfil de ${data.blog.author?.name}`}
                                    className='shrink-0'
                                >
                                    <Avatar className='hover:ring-2 hover:ring-violet-400 transition-all'>
                                        <AvatarImage src={data.blog.author?.avatar} alt={data.blog.author?.name} />
                                        <AvatarFallback>{data.blog.author?.name?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                </Link>
                                <div>
                                    <Link
                                        to={RouteAuthorProfile(data.blog.author?._id)}
                                        className='font-bold dark:text-slate-100
                                            hover:text-violet-700 dark:hover:text-violet-400
                                            transition-colors'
                                    >
                                        {data.blog.author?.name}
                                    </Link>
                                    <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400'>
                                        <span>{moment(data.blog.createdAt).format('DD/MM/YYYY')}</span>
                                        <span aria-hidden>·</span>
                                        <span className='flex items-center gap-1'>
                                            <MdOutlineTimer size={13} />
                                            {getReadingTime(data.blog.blogContent)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className='flex items-center gap-5 dark:text-slate-100'>
                                {isAuthor && (
                                    <Link to={RouteEditBlog(data.blog._id)} title='Editar blog'>
                                        <FiEdit className='text-violet-500 hover:text-violet-700 cursor-pointer' size={18} />
                                    </Link>
                                )}
                                <LikeCount props={{ blogId: data.blog._id }} />
                                <CommentCount props={{ blogId: data.blog._id }} />
                            </div>
                        </div>
                        <div className='my-5'>
                            <img src={data.blog.featuredImage} alt={data.blog.title} className='rounded' />
                        </div>
                        <div
                            className='blog-content'
                            dangerouslySetInnerHTML={{ __html: decode(data.blog.blogContent || '') }}
                        />
                        <div className='border-t dark:border-slate-700 mt-8 pt-5 flex flex-col gap-6'>
                            <ShareButtons url={articleUrl} title={data.blog.title} />
                            <Comment props={{ blogId: data.blog._id }} />
                        </div>
                    </div>
                    <div className='border dark:border-slate-700 rounded md:w-[30%] w-full p-5 dark:bg-slate-800'>
                        <RelatedBlog props={{
                            category: data.blog.category?.slug ?? category,
                            currentBlog: slug,
                        }} />
                    </div>
                </>
            )}
        </div>
    )
}

export default SingleBlogDetails