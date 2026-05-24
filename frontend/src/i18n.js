import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import es from './locales/es.json'
import en from './locales/en.json'

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            es: { translation: es },
            en: { translation: en },
        },
        // Idioma por defecto: español
        fallbackLng: 'es',
        // El detector intenta leer de localStorage primero,
        // luego del navegador. Lo sobreescribimos desde zustand.
        detection: {
            order: ['localStorage', 'navigator'],
            lookupLocalStorage: 'blog_lang',
            cacheUserLanguage: true,
        },
        interpolation: {
            // React ya escapa por defecto
            escapeValue: false,
        },
    })

export default i18n