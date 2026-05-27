import { useQuery } from '@tanstack/react-query'
import { useLanguageStore } from '@/store/useLanguageStore'
import { getEnv } from '@/helpers/getEnv'

export const useBlogTags = (blogId, originalTags = []) => {
    const lang = useLanguageStore((state) => state.lang)

    const { data } = useQuery({
        queryKey: ['blog-tags', blogId, lang],
        queryFn: async () => {
            const res = await fetch(
                `${getEnv('VITE_BASE_API_URL')}/blogs/translate-tags/${blogId}/${lang}`,
                { method: 'GET', credentials: 'include' },
            )
            const json = await res.json()
            if (!res.ok) throw new Error(json.message)
            return json.translatedTags
        },
        enabled: !!blogId && lang !== 'es' && originalTags.length > 0,
        staleTime: 10 * 60 * 1000,
        retry: 1,
    })

    if (lang === 'es' || !data || data.length === 0) return originalTags
    return data
}