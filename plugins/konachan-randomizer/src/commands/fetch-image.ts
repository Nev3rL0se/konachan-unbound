const POSTS_URL = 'https://konachan.com/post.json';

type Post = {
	file_url?: unknown;
	jpeg_url?: unknown;
	sample_url?: unknown;
};

/** Builds the Konachan tag query: the rating, a random order, then the user's extra tags. */
export function buildTags(nsfw: boolean, extraTags: string): string {
	const extra = extraTags.split(/\s+/).filter(Boolean);

	return [nsfw ? 'rating:explicit' : 'rating:safe', 'order:random', ...extra].join(' ');
}

function pickUrl(post: Post): string | undefined {
	for (const candidate of [post.file_url, post.jpeg_url, post.sample_url]) {
		if (typeof candidate !== 'string' || candidate.length === 0) continue;

		return candidate.startsWith('//') ? `https:${candidate}` : candidate;
	}

	return undefined;
}

/** Fetches one random Konachan post and returns its image URL, or undefined when nothing matched. */
export async function fetchRandomImage(nsfw: boolean, extraTags: string): Promise<string | undefined> {
	const query = encodeURIComponent(buildTags(nsfw, extraTags));
	const response = await fetch(`${POSTS_URL}?limit=1&tags=${query}`);

	if (!response.ok) throw new Error(`HTTP ${response.status}`);

	const posts: unknown = await response.json();
	if (!Array.isArray(posts) || posts.length === 0) return undefined;

	return pickUrl(posts[0] as Post);
}
