import React from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { zodResolver } from '@hookform/resolvers/zod'
import z from 'zod'
import { Card } from '@/components/ui/card'
import { Link, useNavigate } from 'react-router-dom'
import { RouteSignIn } from '@/helpers/RouteName'
import { getEnv } from '@/helpers/getEnv'
import { showToast } from '@/helpers/showToast'
import GoogleLogin from '@/components/GoogleLogin'
import { useMutation } from '@tanstack/react-query'
import { useThemeStore } from '@/store/useThemeStore'
import { useTranslation } from 'react-i18next'

const SignUp = () => {
    const navigate = useNavigate()
    const { t } = useTranslation()

    const formSchema = z.object({
        name: z.string().min(3),
        email: z.string().email(),
        password: z.string().min(8),
        confirmPassword: z.string().min(8),
    }).refine((d) => d.password === d.confirmPassword, {
        message: 'Las contraseñas no coinciden.',
        path: ['confirmPassword'],
    })

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
    })

    const registerMutation = useMutation({
        mutationFn: async (values) => {
            const response = await fetch(`${getEnv('VITE_BASE_API_URL')}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values),
            })
            const data = await response.json()
            if (!response.ok) throw new Error(data.message)
            return data
        },
        onSuccess: (data) => {
            showToast('success', data.message)
            navigate(RouteSignIn)
        },
        onError: (error) => {
            showToast('error', error.message)
        },
    })

    return (
        <div className='flex justify-center items-center h-screen w-screen'>
            <Card className='w-100 p-4'>
                <h1 className='text-2xl font-bold text-center mb-5'>{t('auth.signUp')}</h1>
                <div>
                    <GoogleLogin />
                    <div className='border my-5 flex justify-center items-center'>
                        <span className='absolute bg-white dark:bg-black dark:text-white'>
                            {t('auth.or')}
                        </span>
                    </div>
                </div>
                <FormProvider {...form}>
                    <form
                        onSubmit={form.handleSubmit((values) => registerMutation.mutate(values))}
                        className="w-full max-w-sm space-y-4"
                    >
                        <div className='flex flex-col gap-2'>
                            <label className="text-sm font-medium">{t('auth.name')}</label>
                            <Input {...form.register('name')} placeholder={t('auth.enterName')} />
                            {form.formState.errors.name && (
                                <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                            )}
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label className="text-sm font-medium">{t('auth.email')}</label>
                            <Input {...form.register('email')} placeholder={t('auth.enterEmail')} />
                            {form.formState.errors.email && (
                                <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
                            )}
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label className="text-sm font-medium">{t('auth.password')}</label>
                            <Input
                                type="password"
                                {...form.register('password')}
                                placeholder={t('auth.enterPassword')}
                            />
                            {form.formState.errors.password && (
                                <p className="text-sm text-red-500">{form.formState.errors.password.message}</p>
                            )}
                        </div>
                        <div className='flex flex-col gap-2'>
                            <label className="text-sm font-medium">{t('auth.confirmPassword')}</label>
                            <Input
                                type="password"
                                {...form.register('confirmPassword')}
                                placeholder={t('auth.enterConfirmPassword')}
                            />
                            {form.formState.errors.confirmPassword && (
                                <p className="text-sm text-red-500">{form.formState.errors.confirmPassword.message}</p>
                            )}
                        </div>
                        <div className='mt-5'>
                            <Button type="submit" className='w-full' disabled={registerMutation.isPending}>
                                {registerMutation.isPending ? t('auth.creatingAccount') : t('auth.signUp')}
                            </Button>
                            <div className='mt-3 text-sm flex justify-center items-center gap-2'>
                                <p>{t('auth.hasAccount')}</p>
                                <Link className='text-blue-500 hover:underline' to={RouteSignIn}>
                                    {t('auth.loginHere')}
                                </Link>
                            </div>
                        </div>
                    </form>
                </FormProvider>
            </Card>
        </div>
    )
}

export default SignUp