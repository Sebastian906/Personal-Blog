import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import i18n from '../i18n'

export const useLanguageStore = create(
    persist(
        (set) => ({
            // 'es' | 'en'
            lang: 'es',

            setLang: (lang) => {
                i18n.changeLanguage(lang)
                set({ lang })
            },

            toggleLang: () => {
                set((state) => {
                    const next = state.lang === 'es' ? 'en' : 'es'
                    i18n.changeLanguage(next)
                    return { lang: next }
                })
            },
        }),
        {
            name: 'blog_lang',
            storage: createJSONStorage(() => localStorage),
            // Al rehidratar, sincronizar i18next con el valor guardado
            onRehydrateStorage: () => (state) => {
                if (state?.lang) {
                    i18n.changeLanguage(state.lang)
                }
            },
        },
    ),
)