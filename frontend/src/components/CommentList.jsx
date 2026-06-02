import { getEnv } from '@/helpers/getEnv'
import { useFetch } from '@/hooks/useFetch'
import { useCommentReplies } from '@/hooks/useCommentReplies'
import React, { useEffect } from 'react'
import Loading from './Loading'
import CommentItem from './CommentItem'
import { useTranslation } from 'react-i18next'
import { FaRegComment } from 'react-icons/fa'

const CommentList = ({ props }) => {
    const { t } = useTranslation()

    const { data, loading } = useFetch(`${getEnv('VITE_BASE_API_URL')}/comment/get/${props.blogId}`,
        { method: 'GET', credentials: 'include' },
    )

    const { repliesMap, loadingIds, loadReplies, addReply, removeReply } = useCommentReplies()

    const existingComments = data?.comments ?? []

    const allComments = props.newComment
        ? [props.newComment, ...existingComments]
        : existingComments

    useEffect(() => {
        if (!allComments.length) return
        const ids = allComments.map((c) => c._id ?? c.id).filter(Boolean)
        loadReplies(ids)
    }, [allComments.length])

    if (loading) return <Loading />

    return (
        <div>
            <h4 className='flex items-center gap-2 text-xl font-bold mb-5 dark:text-slate-100'>
                <FaRegComment className='text-violet-400' size={18} />
                {allComments.length}{' '}
                {allComments.length === 1
                    ? t('comments.comment', 'comentario')
                    : t('comments.title')}
            </h4>
            <div className='flex flex-col gap-5'>
                {allComments.length > 0 ? (
                    allComments.map((comment, index) => {
                        const id = comment._id ?? comment.id ?? index
                        return (
                            <CommentItem
                                key={id}
                                comment={comment}
                                replies={repliesMap[id] ?? []}
                                isLoadingReplies={loadingIds.has(String(id))}
                                onLoadReplies={loadReplies}
                                onAddReply={addReply}
                                onDeleteReply={removeReply}
                            />
                        )
                    })
                ) : (
                    <p className='text-sm text-slate-500 dark:text-slate-400'>
                        {t('comments.first')}
                    </p>
                )}
            </div>
        </div>
    )
}

export default CommentList