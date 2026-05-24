import React, { useEffect, useState } from 'react'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { Link } from 'react-router-dom'
import logo from '@/assets/images/logo.png'
import logoDark from '@/assets/images/logo-dark.png'
import { IoHomeOutline } from 'react-icons/io5'
import { BiCategoryAlt } from 'react-icons/bi'
import { FaBlog, FaRegComment } from 'react-icons/fa6'
import { LuUsers } from 'react-icons/lu'
import { RouteBlog, RouteBlogByCategory, RouteCategoryDetails, RouteCommentDetails, RouteIndex, RouteUsers } from '@/helpers/RouteName'
import { useFetch } from '@/hooks/useFetch'
import { getEnv } from '@/helpers/getEnv'
import { resolveIcon } from '@/helpers/resolveIcon'
import { useUserStore } from '@/store/useUserStore'
import { useThemeStore } from '@/store/useThemeStore'
import { useTranslation } from 'react-i18next'

const AppSidebar = () => {

    const user = useUserStore((state) => state.user)
    const isLogginIn = useUserStore((state) => state.isLogginIn)
    const isDark = useThemeStore((state) => state.isDark)
    const { t, i18n } = useTranslation()
    const [translationsMap, setTranslationsMap] = useState({})

    const { data: categoryData } = useFetch(
        `${getEnv('VITE_BASE_API_URL')}/category/all`,
        { method: 'GET', credentials: 'include' },
    )

    const sortedCategories = categoryData?.categories?.length > 0
        ? [...categoryData.categories].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        )
        : []

    const resolveCategoryName = (category) => {
        const key = `category.slugs.${category.slug}`
        if (i18n.exists(key)) return t(key)

        const lang = i18n.language || 'en'
        // use persisted translation if available
        if (lang !== 'es') {
            if (category?.translations?.[lang]?.name) return category.translations[lang].name
            if (translationsMap[category.slug]) return translationsMap[category.slug]
        }

        return category.name
    }

    useEffect(() => {
        if (!sortedCategories || !sortedCategories.length) return
        if (i18n.language === 'es') return

        const missing = sortedCategories
            .filter(cat => !i18n.exists(`category.slugs.${cat.slug}`) && !(cat?.translations?.[i18n.language]?.name))
            .map(cat => cat.slug)

        if (!missing.length) return

            ; (async () => {
                try {
                    const res = await fetch(`${getEnv('VITE_BASE_API_URL')}/category/translate-batch`, {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ slugs: missing, lang: i18n.language }),
                    })
                    const body = await res.json()
                    if (body?.translations) {
                        const map = {}
                        body.translations.forEach(item => { map[item.slug] = item.name })
                        setTranslationsMap(prev => ({ ...prev, ...map }))
                    }
                } catch (err) {
                    // ignore
                }
            })()
    }, [sortedCategories, i18n.language])

    return (
        <Sidebar>
            <SidebarHeader className='bg-slate-100 dark:bg-slate-900'>
                <img src={isDark ? logoDark : logo} alt="Logo" width={120} />
            </SidebarHeader>
            <SidebarContent className='bg-slate-100 dark:bg-slate-900'>
                <SidebarGroup>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                                <Link to={RouteIndex} className='dark:text-slate-100 dark:hover:bg-slate-700'>
                                    <IoHomeOutline />
                                    <span>{t('nav.home')}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        {isLogginIn && user?.role === 'admin' && (
                            <>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild>
                                        <Link to={RouteBlog} className='dark:text-slate-100 dark:hover:bg-slate-700'>
                                            <FaBlog />
                                            <span>{t('nav.blogs')}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild>
                                        <Link to={RouteCommentDetails} className='dark:text-slate-100 dark:hover:bg-slate-700'>
                                            <FaRegComment />
                                            <span>{t('nav.comments')}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </>
                        )}
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                                <Link to={RouteCategoryDetails} className='dark:text-slate-100 dark:hover:bg-slate-700'>
                                    <BiCategoryAlt />
                                    <span>{t('nav.categories')}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                                <Link to={RouteUsers} className='dark:text-slate-100 dark:hover:bg-slate-700'>
                                    <LuUsers />
                                    <span>{t('nav.users')}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>
                <SidebarGroup>
                    <SidebarGroupLabel className='dark:text-slate-400'>
                        {t('nav.categories')}
                    </SidebarGroupLabel>
                    <SidebarMenu>
                        {sortedCategories.map(category => (
                            <SidebarMenuItem key={category._id ?? category.id}>
                                <SidebarMenuButton asChild>
                                    <Link
                                        to={RouteBlogByCategory(category.slug)}
                                        className='dark:text-slate-100 dark:hover:bg-slate-700'
                                    >
                                        {resolveIcon(category.icon)}
                                        <span>{resolveCategoryName(category)}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    )
}

export default AppSidebar