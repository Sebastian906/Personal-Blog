import { decode } from 'entities'

export const getReadingTime = (encodedHtml, label = 'min de lectura', wpm = 200) => {
    if (!encodedHtml) return `1 ${label}`

    const decoded = decode(encodedHtml)
    const plainText = decoded.replace(/<[^>]+>/g, ' ')
    const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length
    const minutes = Math.max(1, Math.ceil(wordCount / wpm))
    return `${minutes} ${label}`
}