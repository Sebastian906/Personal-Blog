import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getEnv } from '@/helpers/getEnv'
import { useFetch } from '@/hooks/useFetch'
import { useBlogTitle } from '@/hooks/useBlogTitle'
import { useBlogTags } from '@/hooks/useBlogTags'
import React, { useCallback, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useBlogContent } from '@/hooks/useBlogContent'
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
import { useTranslation } from 'react-i18next'
import TableOfContents, { parseHeadings } from '@/components/TableOfContents'
import TagBadge from '@/components/TagBadge'
import 'katex/dist/katex.min.css'

const ShareButtons = ({ url, title }) => {
    const { t } = useTranslation()
    const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share

    const SHARE_NETWORKS = [
        {
            key: 'twitter',
            label: t('blog.shareTwitter'),
            icon: FaXTwitter,
            color: 'hover:text-black dark:hover:text-white',
            buildUrl: (u, ttl) =>
                `https://twitter.com/intent/tweet?text=${encodeURIComponent(ttl)}&url=${encodeURIComponent(u)}`,
        },
        {
            key: 'facebook',
            label: t('blog.shareFacebook'),
            icon: FaFacebook,
            color: 'hover:text-blue-600',
            buildUrl: (u) =>
                `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}`,
        },
        {
            key: 'linkedin',
            label: t('blog.shareLinkedin'),
            icon: FaLinkedin,
            color: 'hover:text-blue-500',
            buildUrl: (u, ttl) =>
                `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}&title=${encodeURIComponent(ttl)}`,
        },
        {
            key: 'whatsapp',
            label: t('blog.shareWhatsapp'),
            icon: FaWhatsapp,
            color: 'hover:text-green-500',
            buildUrl: (u, ttl) =>
                `https://wa.me/?text=${encodeURIComponent(`${ttl} ${u}`)}`,
        },
    ]

    const handleNativeShare = useCallback(async () => {
        try {
            await navigator.share({ title, url })
        } catch (err) {
            if (err?.name !== 'AbortError') showToast('error', t('blog.shareError'))
        }
    }, [url, title, t])

    const handleCopyLink = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(url)
            showToast('success', t('blog.linkCopied'))
        } catch {
            showToast('error', t('blog.linkCopyError'))
        }
    }, [url, t])

    const openPopup = useCallback((shareUrl) => {
        window.open(shareUrl, '_blank', 'width=600,height=480,noopener,noreferrer')
    }, [])

    return (
        <div className='flex items-center gap-1 flex-wrap'>
            <span className='text-xs text-slate-500 dark:text-slate-400 mr-1 select-none'>
                {t('blog.share')}
            </span>
            {SHARE_NETWORKS.map(({ key, label, icon: Icon, color, buildUrl }) => (
                <button
                    key={key}
                    type='button'
                    title={label}
                    aria-label={label}
                    onClick={() => openPopup(buildUrl(url, title))}
                    className={`flex items-center justify-center w-8 h-8 rounded-full text-slate-400 dark:text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 ${color}`}
                >
                    <Icon size={16} />
                </button>
            ))}
            {canNativeShare && (
                <button
                    type='button'
                    title={t('blog.shareSystem')}
                    aria-label={t('blog.shareSystem')}
                    onClick={handleNativeShare}
                    className='flex items-center justify-center w-8 h-8 rounded-full text-slate-400 dark:text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-violet-500'
                >
                    <MdIosShare size={18} />
                </button>
            )}
            <button
                type='button'
                title={t('blog.copyLink')}
                aria-label={t('blog.copyLink')}
                onClick={handleCopyLink}
                className='flex items-center justify-center w-8 h-8 rounded-full text-slate-400 dark:text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-violet-500'
            >
                <FaLink size={14} />
            </button>
        </div>
    )
}

const SingleBlogDetails = () => {
    const { category, slug } = useParams()
    const currentUser = useUserStore((state) => state.user)
    const { t } = useTranslation()

    const { data, loading, error } = useFetch(
        `${getEnv('VITE_BASE_API_URL')}/blogs/get-blog/${slug}`,
        { method: 'GET', credentials: 'include' },
        [slug, category],
    )

    const blogId = data?.blog?._id ?? ''
    const originalTitle = data?.blog?.title ?? ''
    const originalTags = data?.blog?.tags ?? []

    const translatedTitle = useBlogTitle(blogId, originalTitle)
    const translatedContent = useBlogContent(blogId, data?.blog?.blogContent ?? '')
    const translatedTags = useBlogTags(blogId, originalTags)

    const { headings, patchedHtml } = useMemo(
        () => parseHeadings(translatedContent),
        [translatedContent],
    )

    if (loading) return <Loading />
    if (error || !data?.blog) return <NotFound />

    const isAuthor = currentUser?._id && data?.blog?.author?._id === currentUser._id
    const articleUrl = window.location.href

    const breadcrumbItems = [
        {
            label: t(`category.slugs.${data.blog.category?.slug}`, data.blog.category?.name ?? category),
            href: RouteBlogByCategory(data.blog.category?.slug ?? category),
        },
        { label: translatedTitle },
    ]

    return (
        <div className='md:flex-nowrap flex-wrap flex justify-between gap-20'>
            <div className='border dark:border-slate-700 rounded md:w-[70%] w-full p-5 dark:bg-slate-800'>
                <Breadcrumb items={breadcrumbItems} />
                <h1 className='text-2xl font-bold mb-5 dark:text-slate-100'>
                    {translatedTitle}
                </h1>
                <div className='flex justify-between items-center'>
                    <div className='flex items-center gap-5'>
                        <Link
                            to={RouteAuthorProfile(data.blog.author?._id)}
                            title={`${t('author.publications')} ${data.blog.author?.name}`}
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
                                className='font-bold dark:text-slate-100 hover:text-violet-700 dark:hover:text-violet-400 transition-colors'
                            >
                                {data.blog.author?.name}
                            </Link>
                            <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400'>
                                <span>{moment(data.blog.createdAt).format('DD/MM/YYYY')}</span>
                                <span aria-hidden>·</span>
                                <span className='flex items-center gap-1'>
                                    <MdOutlineTimer size={13} />
                                    {getReadingTime(translatedContent, t('blog.readingTime'))}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className='flex items-center gap-5 dark:text-slate-100'>
                        {isAuthor && (
                            <Link to={RouteEditBlog(data.blog._id)} title={t('common.edit')}>
                                <FiEdit
                                    className='text-violet-500 hover:text-violet-700 cursor-pointer'
                                    size={18}
                                />
                            </Link>
                        )}
                        <LikeCount props={{ blogId: data.blog._id }} />
                        <CommentCount props={{ blogId: data.blog._id }} />
                    </div>
                </div>
                {translatedTags.length > 0 && (
                    <div className='flex flex-wrap gap-2 mt-4'>
                        {translatedTags.map((tag, i) => (
                            <TagBadge
                                key={originalTags[i] ?? tag}
                                tag={tag}
                                rawTag={originalTags[i] ?? tag}
                                size='md'
                                variant='outline'
                            />
                        ))}
                    </div>
                )}
                <div className='my-5'>
                    <img src={data.blog.featuredImage} alt={translatedTitle} className='rounded' />
                </div>
                <div
                    className='blog-content'
                    dangerouslySetInnerHTML={{ __html: patchedHtml }}
                />
                <div className='border-t dark:border-slate-700 mt-8 pt-5 flex flex-col gap-6'>
                    <ShareButtons url={articleUrl} title={translatedTitle} />
                    <Comment props={{ blogId: data.blog._id }} />
                </div>
            </div>
            <div className='border dark:border-slate-700 rounded md:w-[30%] w-full p-5 dark:bg-slate-800 self-start md:sticky md:top-20'>
                <TableOfContents headings={headings} />
                <RelatedBlog props={{
                    category: data.blog.category?.slug ?? category,
                    currentBlog: slug,
                }} />
            </div>
        </div>
    )
}

export default SingleBlogDetails