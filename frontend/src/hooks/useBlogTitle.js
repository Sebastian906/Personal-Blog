import { useQuery } from '@tanstack/react-query'
import { useLanguageStore } from '@/store/useLanguageStore'
import { getEnv } from '@/helpers/getEnv'

/**
 * Devuelve el título de un blog en el idioma activo.
 *
 * - Si el idioma es 'es', devuelve el título original sin llamar al backend.
 * - Si el idioma es 'en', llama a GET /api/blogs/translate/:blogId/en
 *   La primera llamada traduce y persiste en MongoDB.
 *   Las siguientes llaman al caché de MongoDB (muy rápido).
 *   React Query además mantiene el resultado en memoria durante la sesión,
 *   por lo que en la misma visita no se repite ninguna petición.
 *
 * @param blogId      - _id del blog en MongoDB
 * @param originalTitle - título en español (fallback y valor para lang='es')
 */
export const useBlogTitle = (blogId, originalTitle) => {
    const lang = useLanguageStore((state) => state.lang)

    const { data } = useQuery({
        queryKey: ['blog-title', blogId, lang],
            queryFn: async () => {
            const res = await fetch(
                `${getEnv('VITE_BASE_API_URL')}/blogs/translate/${blogId}/${lang}`,
                { method: 'GET', credentials: 'include' },
            )
                const json = await res.json()
                if (!res.ok) throw new Error(json.message)
                return json.translatedTitle
        },
        // Solo ejecutar cuando el idioma NO es español
        enabled: !!blogId && lang !== 'es',
        // Mantener el resultado 10 minutos en caché de React Query
        staleTime: 10 * 60 * 1000,
        // Si falla la traducción, no mostrar error al usuario: usar original
        retry: 1,
    })

    // Si lang es 'es' o la query no se ejecutó/falló, devolver original
    if (lang === 'es' || !data) return originalTitle
    return data
}