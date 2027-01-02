import { algoliasearch } from "algoliasearch";

const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || '';
const apiKey = process.env.NEXT_PUBLIC_ALGOLIA_API_KEY || '';
export const searchIndexName = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_INDEX || '';
export const suggestIndexName = process.env.NEXT_PUBLIC_ALGOLIA_SUGGEST_INDEX || '';

export const searchClient = algoliasearch(appId, apiKey);

// Header suggestions only: don't spend an Algolia request until the user
// has typed a real query. InstantSearch fires an empty-query search when it
// mounts, which meant every desktop page view cost a request. Queries under
// 3 characters return empty results locally instead of hitting the API.
// The /search page keeps using the plain searchClient above, since its
// "Browse Recipes" state relies on empty-query results.
export const suggestSearchClient = {
    ...searchClient,
    search(requests: any) {
        const list = Array.isArray(requests) ? requests : requests.requests;
        const queries = list.map(
            (request: any) => request.params?.query ?? request.query ?? ''
        );
        if (queries.every((query: string) => query.trim().length < 3)) {
            return Promise.resolve({
                results: list.map(() => ({
                    hits: [],
                    nbHits: 0,
                    nbPages: 0,
                    page: 0,
                    hitsPerPage: 5,
                    processingTimeMS: 0,
                    exhaustiveNbHits: true,
                    query: '',
                    params: '',
                })),
            });
        }
        return (searchClient as any).search(requests);
    },
};
