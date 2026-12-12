import type {
  WPPost,
  WPCategory,
  WPPaginatedResponse,
} from '@/types/wordpress';

const fetchOptions: RequestInit = {
  next: { revalidate: 300 },
};

async function fetchFromBackend<T>(
  path: string,
  params: Record<string, string | number> = {}
): Promise<T> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiBaseUrl) {
    throw new Error('NEXT_PUBLIC_API_URL is not configured');
  }

  const url = new URL(
    `${apiBaseUrl.replace(/\/+$/, '')}/tayyran-data/${path}`
  );
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });

  const response = await fetch(url, fetchOptions);
  if (!response.ok) {
    throw new Error(`Backend blog API error: ${response.status}`);
  }

  return response.json();
}

export async function getPosts(
  page: number = 1,
  perPage: number = 9
): Promise<WPPaginatedResponse<WPPost>> {
  return fetchFromBackend('posts', { page, perPage });
}

export async function getPostBySlug(slug: string): Promise<WPPost | null> {
  return fetchFromBackend('posts/by-slug', { slug });
}

export async function getCategories(): Promise<WPCategory[]> {
  return fetchFromBackend('categories');
}

export async function getCategoryBySlug(
  slug: string
): Promise<WPCategory | null> {
  return fetchFromBackend('categories/by-slug', { slug });
}

export async function getPostsByCategory(
  categoryId: number,
  page: number = 1,
  perPage: number = 9
): Promise<WPPaginatedResponse<WPPost>> {
  return fetchFromBackend('posts/by-category', {
    categoryId,
    page,
    perPage,
  });
}

export async function getPostsByCategoryIds(
  categoryIds: number[],
  page: number = 1,
  perPage: number = 6
): Promise<WPPaginatedResponse<WPPost>> {
  return fetchFromBackend('posts/by-category', {
    categoryIds: categoryIds.join(','),
    page,
    perPage,
  });
}

export async function getAllPostsByCategoryIds(
  categoryIds: number[]
): Promise<WPPost[]> {
  if (categoryIds.length === 0) return [];
  return fetchFromBackend('posts/all-by-category-ids', {
    categoryIds: categoryIds.join(','),
  });
}

export async function getRelatedPosts(
  categoryIds: number[],
  currentPostId: number,
  limit: number = 3
): Promise<WPPost[]> {
  if (categoryIds.length === 0) return [];
  return fetchFromBackend('posts/related', {
    categoryIds: categoryIds.join(','),
    currentPostId,
    limit,
  });
}

export async function searchPosts(
  query: string,
  page: number = 1,
  perPage: number = 9
): Promise<WPPaginatedResponse<WPPost>> {
  return fetchFromBackend('posts/search', { query, page, perPage });
}

export async function getAdjacentPosts(
  date: string,
  currentSlug: string
): Promise<{ previous: WPPost | null; next: WPPost | null }> {
  return fetchFromBackend('posts/adjacent', { date, currentSlug });
}

export async function getLatestPosts(
  limit: number = 5,
  excludeId?: number
): Promise<WPPost[]> {
  const params: Record<string, string | number> = { limit };
  if (excludeId !== undefined) params.excludeId = excludeId;
  return fetchFromBackend('posts/latest', params);
}
