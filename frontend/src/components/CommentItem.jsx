import React, { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import userIcon from '@/assets/images/user.png'
import moment from 'moment'
import { FaRegComment } from 'react-icons/fa'
import { FiCornerDownRight } from 'react-icons/fi'
import { IoMdClose } from 'react-icons/io'
import { FaTrashAlt } from 'react-icons/fa'
import { getEnv } from '@/helpers/getEnv'
import { showToast } from '@/helpers/showToast'
import { useUserStore } from '@/store/useUserStore'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { RouteSignIn } from '@/helpers/RouteName'

const ReplyRow = ({ reply, onDelete, canDelete }) => {
    const { t } = useTranslation()

    return (
        <div className='flex gap-3 group'>
            <div className='flex flex-col items-center shrink-0'>
                <div className='w-px flex-1 bg-slate-200 dark:bg-slate-700 mt-1' />
            </div>
            <div className='flex gap-3 pb-3 w-full'>
                <Avatar className='w-7 h-7 shrink-0 mt-0.5'>
                    <AvatarImage src={reply.author?.avatar || userIcon} />
                    <AvatarFallback className='text-xs'>
                        {reply.author?.name?.charAt(0)?.toUpperCase()}
                    </AvatarFallback>
                </Avatar>
                <div className='flex-1 min-w-0'>
                    <div className='flex items-center justify-between gap-2'>
                        <div className='flex items-center gap-2 flex-wrap'>
                            <span className='text-sm font-semibold dark:text-slate-100'>
                                {reply.author?.name}
                            </span>
                            <span className='text-xs text-slate-400 dark:text-slate-500'>
                                {reply.createdAt
                                    ? moment(reply.createdAt).fromNow()
                                    : t('common.now')}
                            </span>
                        </div>
                        {canDelete && (
                            <button
                                type='button'
                                title={t('common.delete')}
                                onClick={() => onDelete(reply._id ?? reply.id)}
                                className='opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400'
                            >
                                <FaTrashAlt size={12} />
                            </button>
                        )}
                    </div>
                    <p className='text-sm mt-0.5 dark:text-slate-300 wrap-break-word'>
                        {reply.reply}
                    </p>
                </div>
            </div>
        </div>
    )
}

const ReplyForm = ({ commentId, onSuccess, onCancel }) => {
    const { t } = useTranslation()
    const currentUser = useUserStore((state) => state.user)
    const [text, setText] = useState('')

    const mutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(`${getEnv('VITE_BASE_API_URL')}/comment-reply/add`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    commentId,
                    author: currentUser._id,
                    reply: text.trim(),
                }),
            })
            const json = await res.json()
            if (!res.ok) throw new Error(json.message)
            return json
        },
        onSuccess: (data) => {
            onSuccess(data.reply)
            setText('')
        },
        onError: (err) => showToast('error', err.message),
    })

    const canSubmit = text.trim().length >= 2 && !mutation.isPending

    return (
        <div className='flex gap-2 mt-2 ml-10'>
            <Avatar className='w-7 h-7 shrink-0 mt-0.5'>
                <AvatarImage src={currentUser?.avatar || userIcon} />
                <AvatarFallback className='text-xs'>
                    {currentUser?.name?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
            </Avatar>
            <div className='flex-1 flex flex-col gap-2'>
                <Textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t('comments.replyPlaceholder')}
                    className='min-h-18 text-sm resize-none dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100 dark:placeholder:text-slate-400'
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && canSubmit) {
                            e.preventDefault()
                            mutation.mutate()
                        }
                    }}
                />
                <div className='flex gap-2 justify-end'>
                    <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        onClick={onCancel}
                        className='text-slate-500 dark:text-slate-400 h-8'
                    >
                        <IoMdClose size={14} className='mr-1' />
                        {t('comments.cancelReply')}
                    </Button>
                    <Button
                        type='button'
                        size='sm'
                        disabled={!canSubmit}
                        onClick={() => mutation.mutate()}
                        className='h-8 bg-violet-600 hover:bg-violet-700 text-white dark:bg-violet-500 dark:hover:bg-violet-600'
                    >
                        <FiCornerDownRight size={13} className='mr-1' />
                        {mutation.isPending
                            ? t('comments.replyPublishing')
                            : t('comments.replyPublish')}
                    </Button>
                </div>
            </div>
        </div>
    )
}

const CommentItem = ({
    comment,
    replies = [],
    isLoadingReplies = false,
    onLoadReplies,
    onAddReply,
    onDeleteReply,
}) => {
    const { t } = useTranslation()
    const isLogginIn = useUserStore((state) => state.isLogginIn)
    const currentUser = useUserStore((state) => state.user)

    const [showReplies, setShowReplies] = useState(false)
    const [showForm, setShowForm] = useState(false)

    const replyCount = replies.length

    const handleToggleReplies = () => {
        if (!showReplies && replyCount === 0) {
            onLoadReplies([comment._id ?? comment.id])
        }
        setShowReplies((p) => !p)
    }

    const handleReplySuccess = (newReply) => {
        onAddReply(comment._id ?? comment.id, newReply)
        setShowForm(false)
        setShowReplies(true)
    }

    const handleDeleteReply = async (replyId) => {
        if (!confirm(t('common.confirm'))) return
        try {
            const res = await fetch(
                `${getEnv('VITE_BASE_API_URL')}/comment-reply/delete/${replyId}`,
                { method: 'DELETE', credentials: 'include' },
            )
            const json = await res.json()
            if (!res.ok) throw new Error(json.message)
            onDeleteReply(comment._id ?? comment.id, replyId)
            showToast('success', json.message)
        } catch (err) {
            showToast('error', err.message)
        }
    }

    const canDeleteReply = (reply) =>
        isLogginIn &&
        (currentUser?.role === 'admin' ||
            currentUser?._id === (reply.author?._id ?? reply.author))

    const commentId = comment._id ?? comment.id

    return (
        <div className='flex gap-3'>
            <div className='flex flex-col items-center shrink-0'>
                <Avatar className='w-9 h-9 shrink-0'>
                    <AvatarImage src={comment.author?.avatar || userIcon} />
                    <AvatarFallback>
                        {comment.author?.name?.charAt(0)?.toUpperCase()}
                    </AvatarFallback>
                </Avatar>
                {(showReplies || showForm) && (
                    <div className='w-px flex-1 bg-slate-200 dark:bg-slate-700 mt-2' />
                )}
            </div>
            <div className='flex-1 min-w-0 pb-2'>
                <div className='flex items-center gap-2 flex-wrap'>
                    <span className='font-semibold text-sm dark:text-slate-100'>
                        {comment.author?.name}
                    </span>
                    <span className='text-xs text-slate-400 dark:text-slate-500'>
                        {comment.createdAt
                            ? moment(comment.createdAt).fromNow()
                            : t('common.now')}
                    </span>
                </div>
                <p className='mt-1 text-sm dark:text-slate-200 wrap-break-word'>
                    {comment.comment}
                </p>
                <div className='flex items-center gap-3 mt-2'>
                    {isLogginIn ? (
                        <button
                            type='button'
                            onClick={() => setShowForm((p) => !p)}
                            className='flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 hover:text-violet-800 dark:hover:text-violet-300 transition-colors'
                        >
                            <FiCornerDownRight size={13} />
                            {t('comments.reply')}
                        </button>
                    ) : (
                        <Link
                            to={RouteSignIn}
                            className='flex items-center gap-1 text-xs text-slate-400 hover:text-violet-500 transition-colors'
                        >
                            <FiCornerDownRight size={13} />
                            {t('comments.loginToReply')}
                        </Link>
                    )}
                    <button
                        type='button'
                        onClick={handleToggleReplies}
                        className='flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors'
                    >
                        <FaRegComment size={11} />
                        {showReplies
                            ? t('comments.hideReplies')
                            : replyCount > 0
                                ? `${replyCount} ${replyCount === 1
                                    ? t('comments.oneReply')
                                    : t('comments.replies')}`
                                : t('comments.showReplies')}
                    </button>
                </div>
                {showForm && (
                    <ReplyForm
                        commentId={commentId}
                        onSuccess={handleReplySuccess}
                        onCancel={() => setShowForm(false)}
                    />
                )}
                {showReplies && (
                    <div className='mt-3 ml-1 flex flex-col'>
                        {isLoadingReplies ? (
                            <p className='text-xs text-slate-400 dark:text-slate-500 ml-10 py-2'>
                                {t('common.loading')}
                            </p>
                        ) : replies.length > 0 ? (
                            replies.map((reply) => (
                                <ReplyRow
                                    key={reply._id ?? reply.id}
                                    reply={reply}
                                    onDelete={handleDeleteReply}
                                    canDelete={canDeleteReply(reply)}
                                />
                            ))
                        ) : (
                            <p className='text-xs text-slate-400 dark:text-slate-500 ml-10 py-2'>
                                {t('comments.noReplies')}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default CommentItem