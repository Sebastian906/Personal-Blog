import { useQuery } from '@tanstack/react-query'
import { useLanguageStore } from '@/store/useLanguageStore'
import { getEnv } from '@/helpers/getEnv'
import { decode } from 'entities'

function multiDecode(str) {
    if (!str) return ''
    let prev = null
    let cur = String(str)
    let attempts = 0
    // Repetir la decodificación un par de veces para manejar dobles-encodings accidentales
    while (cur !== prev && attempts < 5) {
        prev = cur
        try {
            cur = decode(prev)
        } catch (e) {
            // Si decode falla por alguna razón, devolver lo que tengamos
            return prev
        }
        attempts += 1
    }
    return cur
}

export const useBlogContent = (blogId, originalContent) => {
    const lang = useLanguageStore((state) => state.lang)

    const { data } = useQuery({
        queryKey: ['blog-content', blogId, lang],
        queryFn: async () => {
            const res = await fetch(
                `${getEnv('VITE_BASE_API_URL')}/blogs/translate-content/${blogId}/${lang}`,
                { method: 'GET', credentials: 'include' },
            )
            const json = await res.json()
            if (!res.ok) throw new Error(json.message)
            return json.translatedContent
        },
        // Solo ejecutar cuando el idioma NO es español
        enabled: !!blogId && lang !== 'es',
        // Mantener el resultado 10 minutos en caché de React Query
        staleTime: 10 * 60 * 1000,
        // Si falla la traducción, no mostrar error al usuario: usar original
        retry: 1,
    })

    // Devolver siempre el HTML decodificado (para que el componente pueda usarlo directamente)
    if (lang === 'es' || !data) return multiDecode(originalContent || '')
    return multiDecode(data || '')
}
