import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getEnv } from '@/helpers/getEnv'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import React, { useEffect, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import z from 'zod'
import slugify from 'slugify'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useFetch } from '@/hooks/useFetch'
import Dropzone from 'react-dropzone'
import Editor from '@/components/Editor'
import Loading from '@/components/Loading'
import { showToast } from '@/helpers/showToast'
import { useUserStore } from '@/store/useUserStore'
import { useNavigate, useParams } from 'react-router-dom'
import { RouteBlog } from '@/helpers/RouteName'
import { decode } from 'entities'
import TagInput from '@/components/TagInput'
import { useTranslation } from 'react-i18next'

const formSchema = z.object({
    author: z.string().min(1, 'El autor es requerido.'),
    category: z.string().min(1, 'La categoría es requerida.'),
    title: z.string().min(3, 'El título debe ser de al menos 3 caracteres.'),
    slug: z.string().min(3, 'La ficha debe ser de al menos 3 caracteres.'),
    blogContent: z.string().min(3, 'El contenido del blog debe ser de al menos 3 caracteres.'),
})

const EditBlog = () => {

    const { blog_id: blogId } = useParams()
    const navigate = useNavigate()
    const { t } = useTranslation()

    const [filePreview, setFilePreview] = useState()
    const [file, setFile] = useState()
    const [tags, setTags] = useState([])

    const currentUser = useUserStore((state) => state.user)

    const { data: categoryData } = useFetch(`${getEnv('VITE_BASE_API_URL')}/category/all`, {
        method: 'GET',
        credentials: 'include'
    })

    const { data: blogData, loading: blogLoading } = useFetch(
        `${getEnv('VITE_BASE_API_URL')}/blogs/show/${blogId}`,
        { method: 'GET', credentials: 'include' },
        [blogId],
    )

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: { author: '', category: '', title: '', slug: '', blogContent: '' },
    })

    useEffect(() => {
        if (blogData?.blog) {
            const { author, category, title, slug, blogContent, featuredImage, image, tags: blogTags } = blogData.blog
            setFilePreview(featuredImage ?? image ?? '')
            setTags(Array.isArray(blogTags) ? blogTags : [])
            form.reset({
                author: author?._id ?? author ?? '',
                category: category?._id ?? category ?? '',
                title: title ?? '',
                slug: slug ?? '',
                blogContent: blogContent ?? '',
            })
        }
    }, [blogData, form])

    useEffect(() => {
        if (currentUser?._id && !form.getValues('author')) {
            form.setValue('author', currentUser._id, { shouldValidate: false })
        }
    }, [currentUser?._id])

    const blogTitle = form.watch('title')

    useEffect(() => {
        if (blogTitle) {
            form.setValue('slug', slugify(blogTitle, { lower: true, strict: true }), {
                shouldValidate: true,
            })
        }
    }, [blogTitle, form.setValue])

    const blogMutation = useMutation({
        mutationFn: async (values) => {
            if (!currentUser?._id) throw new Error('Usuario no autenticado')

            const dataToSend = {
                author: currentUser._id,
                category: values.category,
                title: values.title,
                slug: values.slug,
                blogContent: values.blogContent,
                tags,
            }

            const formData = new FormData()
            formData.append('data', JSON.stringify(dataToSend))
            if (file) formData.append('file', file)

            const response = await fetch(`${getEnv('VITE_BASE_API_URL')}/blogs/update/${blogId}`, {
                method: 'PUT',
                credentials: 'include',
                body: formData,
            })

            const data = await response.json()
            if (!response.ok) throw new Error(data.message)
            return data
        },
        onSuccess: (data) => {
            form.reset()
            setFile()
            setFilePreview()
            setTags([])
            showToast('success', data.message)
            navigate(RouteBlog)
        },
        onError: (error) => {
            showToast('error', error.message)
        },
    })

    const handleFileSection = (files) => {
        const file = files[0]
        const preview = URL.createObjectURL(file)
        setFile(file)
        setFilePreview(preview)
    }

    const handleEditorData = (event, editor) => {
        const data = editor.getData()
        form.setValue('blogContent', data, { shouldValidate: true })
    }

    if (blogLoading) return <Loading />

    return (
        <div>
            <Card className='pt-5 bg-slate-100 dark:bg-slate-800 dark:ring-slate-700'>
                <CardContent>
                    <h1 className='text-2xl font-bold mb-4 dark:text-slate-100'>{t('blog.editBlog')}</h1>
                    <FormProvider {...form}>
                        <form
                            onSubmit={form.handleSubmit((values) => blogMutation.mutate(values))}
                            className="w-full space-y-4"
                        >
                            <div className='flex flex-col gap-2'>
                                <label className="text-sm font-medium dark:text-slate-100">
                                    {t('blog.category')}
                                </label>
                                <Select
                                    onValueChange={(value) => form.setValue('category', value, { shouldValidate: true })}
                                    value={form.watch('category')}
                                >
                                    <SelectTrigger className='dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100'>
                                        <SelectValue placeholder={t('blog.select')} />
                                    </SelectTrigger>
                                    <SelectContent className='dark:bg-slate-800 dark:border-slate-700'>
                                        {categoryData?.categories?.length > 0
                                            ? categoryData.categories.map(category => (
                                                <SelectItem
                                                    key={category._id}
                                                    value={category._id}
                                                    className='dark:text-slate-100 dark:focus:bg-slate-700'
                                                >
                                                    {category.name}
                                                </SelectItem>
                                            ))
                                            : <SelectItem disabled>{t('blog.noCategories')}</SelectItem>
                                        }
                                    </SelectContent>
                                </Select>
                                {form.formState.errors.category && (
                                    <p className="text-sm text-red-500">{form.formState.errors.category.message}</p>
                                )}
                            </div>
                            <div className='flex flex-col gap-2'>
                                <label className="text-sm font-medium dark:text-slate-100">
                                    {t('blog.title')}
                                </label>
                                <Input
                                    {...form.register("title")}
                                    placeholder={t('blog.enterTitle')}
                                    className='dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100 dark:placeholder:text-slate-400'
                                />
                                {form.formState.errors.title && (
                                    <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>
                                )}
                            </div>
                            <div className='flex flex-col gap-2'>
                                <label className="text-sm font-medium dark:text-slate-100">
                                    {t('blog.slug')}
                                </label>
                                <Input
                                    {...form.register("slug")}
                                    placeholder={t('blog.enterSlug')}
                                    className='dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100 dark:placeholder:text-slate-400'
                                />
                                {form.formState.errors.slug && (
                                    <p className="text-sm text-red-500">{form.formState.errors.slug.message}</p>
                                )}
                            </div>
                            <div className='flex flex-col gap-2'>
                                <label className="text-sm font-medium dark:text-slate-100">
                                    {t('tags.label')}
                                    <span className='ml-1 text-xs font-normal text-muted-foreground dark:text-slate-400'>
                                        {t('tags.hint')}
                                    </span>
                                </label>
                                <TagInput value={tags} onChange={setTags} maxTags={10} />
                            </div>
                            <div className='flex flex-col gap-2'>
                                <span className='block dark:text-slate-100 text-sm font-medium'>
                                    {t('blog.image')}
                                </span>
                                <Dropzone onDrop={acceptedFiles => handleFileSection(acceptedFiles)}>
                                    {({ getRootProps, getInputProps }) => (
                                        <div {...getRootProps()}>
                                            <input {...getInputProps()} />
                                            <div className='flex justify-center items-center w-36 h-36 border-2 border-dashed rounded dark:border-slate-600 overflow-hidden bg-white dark:bg-slate-700'>
                                                {filePreview
                                                    ? <img src={filePreview} className='w-full h-full object-cover' alt='preview' />
                                                    : <span className='text-xs text-muted-foreground dark:text-slate-400 text-center px-2'>{t('upload.clickOrDrag')}</span>
                                                }
                                            </div>
                                        </div>
                                    )}
                                </Dropzone>
                            </div>
                            <div className='mb-3'>
                                <div className='flex flex-col gap-2'>
                                    <label className="text-sm font-medium dark:text-slate-100">
                                        {t('blog.content')}
                                    </label>
                                    <Editor
                                        props={{ initialData: decode(form.watch('blogContent') || ''), onChange: handleEditorData }}
                                    />
                                    {form.formState.errors.blogContent && (
                                        <p className="text-sm text-red-500">{form.formState.errors.blogContent.message}</p>
                                    )}
                                </div>
                            </div>
                            <Button type="submit" className='w-full' disabled={blogMutation.isPending}>
                                {blogMutation.isPending ? t('blog.saving') : t('blog.save')}
                            </Button>
                        </form>
                    </FormProvider>
                </CardContent>
            </Card>
        </div>
    )
}

export default EditBlog