import { decode } from 'entities'

export const getReadingTime = (encodedHtml, wpm = 200) => {
    if (!encodedHtml) return '1 min de lectura'

    // 1. Decodificar entities
    const decoded = decode(encodedHtml)

    // 2. Eliminar etiquetas HTML
    const plainText = decoded.replace(/<[^>]+>/g, ' ')

    // 3. Contar palabras (dividir por espacios, filtrar vacíos)
    const wordCount = plainText
        .trim()
        .split(/\s+/)
        .filter(Boolean).length

    // 4. Calcular minutos
    const minutes = Math.max(1, Math.ceil(wordCount / wpm))
    return `${minutes} min de lectura`
}