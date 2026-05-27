export const RouteIndex = '/'
export const RouteSignIn = '/sign-in'
export const RouteSignUp = '/sign-up'
export const RouteProfile = '/profile'
export const RouteCategoryDetails = '/categories'
export const RouteAddCategory = '/category/add'
export const RouteEditCategory = (category_id) => {
    if (category_id) {
        return `/category/edit/${category_id}`
    } else {
        return `/category/edit/:category_id`
    }
}
export const RouteBlog = '/blog'
export const RouteAddBlog = '/blog/add'
export const RouteEditBlog = (blog_id) => {
    if (blog_id) {
        return `/blog/edit/${blog_id}`
    } else {
        return `/blog/edit/:blog_id`
    }
}
export const RouteBlogDetails = (categorySlug, blogSlug) => {
    if (categorySlug && blogSlug) {
        return `/blog/details/${categorySlug}/${blogSlug}`
    }
    else {
        return `/blog/details/:category/:slug` 
    }
}
export const RouteBlogByCategory = (category) => {
    if (category) {
        return `/blog/${category}`
    } else {
        return `/blog/:category`
    }
}
export const RouteBlogByTag = (tag) => {
    if (tag) {
        return `/tag/${encodeURIComponent(tag)}`
    } else {
        return `/tag/:tag`
    }
}
export const RouteSearch = (q) => {
    if (q) {
        return `/search?q=${q}`
    } else {
        return `/search`
    }
}
export const RouteAuthorProfile = (userId) => {
    if (userId) {
        return `/author/${userId}`
    } else {
        return `/author/:userId`
    }
}
export const RouteCommentDetails = '/comments'
export const RouteUsers = '/users'