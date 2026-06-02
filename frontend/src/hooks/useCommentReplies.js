import { useState, useCallback } from 'react'
import { getEnv } from '@/helpers/getEnv'

export const useCommentReplies = () => {
    const [repliesMap, setRepliesMap] = useState({})
    const [loadingIds, setLoadingIds] = useState(new Set())

    const loadReplies = useCallback(async (commentIds) => {
        if (!commentIds?.length) return
        const pending = commentIds.filter((id) => !loadingIds.has(id))
        if (!pending.length) return

        setLoadingIds((prev) => {
            const next = new Set(prev)
            pending.forEach((id) => next.add(id))
            return next
        })

        try {
            const res = await fetch(
                `${getEnv('VITE_BASE_API_URL')}/comment-reply/batch/${pending.join(',')}`,
                { method: 'GET', credentials: 'include' },
            )
            const json = await res.json()
            if (!res.ok) throw new Error(json.message)

            setRepliesMap((prev) => ({ ...prev, ...json.repliesMap }))
        } catch (err) {
            console.error('[useCommentReplies] loadReplies error:', err)
        } finally {
            setLoadingIds((prev) => {
                const next = new Set(prev)
                pending.forEach((id) => next.delete(id))
                return next
            })
        }
    }, [loadingIds])

    const addReply = useCallback((commentId, reply) => {
        setRepliesMap((prev) => ({
            ...prev,
            [commentId]: [...(prev[commentId] ?? []), reply],
        }))
    }, [])

    const removeReply = useCallback((commentId, replyId) => {
        setRepliesMap((prev) => ({
            ...prev,
            [commentId]: (prev[commentId] ?? []).filter(
                (r) => (r._id ?? r.id) !== replyId,
            ),
        }))
    }, [])

    return { repliesMap, loadingIds, loadReplies, addReply, removeReply }
}