import { decode } from 'entities'

// Supports two calling styles:
// getReadingTime(encodedHtml, labelString) => "X <labelString>"
// getReadingTime(encodedHtml, wpmNumber) => "X min de lectura" (uses numeric wpm)
export const getReadingTime = (encodedHtml, labelOrWpm = 'min de lectura', maybeWpm = 200) => {
    if (!encodedHtml) {
        const label = typeof labelOrWpm === 'number' ? 'min de lectura' : (labelOrWpm || 'min de lectura')
        return `1 ${label}`
    }

    // 1. Decodificar entities
    const decoded = decode(encodedHtml)

    // 2. Eliminar etiquetas HTML
    const plainText = decoded.replace(/<[^>]+>/g, ' ')

    // 3. Contar palabras (dividir por espacios, filtrar vacíos)
    const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length

    // Determine label and wpm depending on argument types
    let label = 'min de lectura'
    let wpm = 200
    if (typeof labelOrWpm === 'number') {
        wpm = labelOrWpm
    } else {
        label = labelOrWpm || label
        if (typeof maybeWpm === 'number') wpm = maybeWpm
    }

    // 4. Calcular minutos
    const minutes = Math.max(1, Math.ceil(wordCount / wpm))
    return `${minutes} ${label}`
}