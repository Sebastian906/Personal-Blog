import React from 'react'
import { useParams } from 'react-router-dom'
import { useFetch } from '@/hooks/useFetch'
import { getEnv } from '@/helpers/getEnv'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import Loading from '@/components/Loading'
import NotFound from '@/components/NotFound'
import AuthorBlogList from '@/components/AuthorBlogList'
import moment from 'moment'
import { MdOutlineEmail, MdOutlineCalendarMonth } from 'react-icons/md'
import { FaUserShield, FaUser } from 'react-icons/fa6'
import userIcon from '@/assets/images/user.png'

const AuthorProfile = () => {
    const { userId } = useParams()

    const { data, loading, error } = useFetch(`${getEnv('VITE_BASE_API_URL')}/users/public-profile/${userId}`,
        { method: 'GET', credentials: 'include' },
        [userId],
    )

    if (loading) return <Loading />
    if (error || !data?.profile) return <NotFound />

    const { profile } = data

    const initials = profile.name
        ?.split(' ')
        .map(w => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2) || 'U'

    const isAdmin = profile.role === 'admin'

    return (
        <div className='max-w-4xl mx-auto'>
            <Card className='mb-8 bg-slate-100 dark:bg-slate-800 dark:ring-slate-700'>
                <CardContent className='pt-6'>
                    <div className='flex flex-col sm:flex-row items-center sm:items-start gap-6'>
                        <Avatar className='w-24 h-24 shrink-0'>
                            <AvatarImage
                                src={profile.avatar || userIcon}
                                alt={profile.name}
                            />
                            <AvatarFallback className='text-2xl font-bold'>
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div className='flex-1 min-w-0 text-center sm:text-left'>
                            <div className='flex flex-col sm:flex-row sm:items-center gap-2 mb-1'>
                                <h1 className='text-2xl font-bold dark:text-slate-100 truncate'>
                                    {profile.name}
                                </h1>
                                <Badge
                                    className={`w-fit mx-auto sm:mx-0 flex items-center gap-1
                                        ${isAdmin
                                            ? 'bg-violet-500 hover:bg-violet-600 text-white'
                                            : 'bg-slate-400 hover:bg-slate-500 text-white'
                                        }`}
                                >
                                    {isAdmin
                                        ? <><FaUserShield size={11} /> Admin</>
                                        : <><FaUser size={11} /> Usuario</>
                                    }
                                </Badge>
                            </div>
                            <div className='flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1
                                text-sm text-gray-500 dark:text-slate-400 mb-3'>
                                <span className='flex items-center justify-center sm:justify-start gap-1'>
                                    <MdOutlineEmail size={14} />
                                    {profile.email}
                                </span>
                                {profile.createdAt && (
                                    <span className='flex items-center justify-center sm:justify-start gap-1'>
                                        <MdOutlineCalendarMonth size={14} />
                                        Miembro desde {moment(profile.createdAt).format('MMMM YYYY')}
                                    </span>
                                )}
                            </div>
                            {profile.bio ? (
                                <p className='text-sm leading-relaxed text-gray-700 dark:text-slate-300
                                    border-l-4 border-violet-400 pl-3 italic'>
                                    {profile.bio}
                                </p>
                            ) : (
                                <p className='text-sm text-gray-400 dark:text-slate-500 italic'>
                                    Este autor aún no ha escrito una descripción.
                                </p>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
            <section>
                <h2 className='text-xl font-bold mb-5 dark:text-slate-100'>
                    Publicaciones de {profile.name}
                </h2>
                <AuthorBlogList authorId={userId} />
            </section>
        </div>
    )
}

export default AuthorProfile