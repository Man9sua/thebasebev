// Shared by the server blog data and the client blog list, so the client never
// imports blog-content.json (1 MB) just for these constants.
export const BLOG_PAGE_SIZE = 12;

export function blogPagePath(page: number) {
  return page <= 1 ? "/resources/blog" : `/resources/blog/page/${page}`;
}
