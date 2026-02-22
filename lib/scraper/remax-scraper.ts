import { buildSearchUrl, SearchFilters } from "./url-builder";
import { parsePropertyListings } from "./parser";
import { getCachedOrFetch } from "./cache";

export interface PropertyFeature {
    type: string;
    value: string | number;
    label: string;
}

export interface Property {
    id: string;
    title: string;
    description: string;
    price: number;
    currency: string;
    operationType: 'venta' | 'alquiler';
    propertyType: string;
    location: {
        estado: string;
        ciudad: string;
        urbanizacion: string;
        lat?: number;
        lng?: number;
    };
    features: PropertyFeature[];
    images: string[];
    url: string;
    agent?: {
        name: string;
        phone: string;
        photoUrl?: string;
    };
}

/**
 * Resolves a free-text location query to the exact `placeName` format
 * that RE/MAX Venezuela's SSR requires for valid filtering.
 * 
 * RE/MAX needs formats like "Anzoátegui, VEN" or "Lechería, Anzoátegui, VEN"
 * — plain text like "neveri" returns the ENTIRE country unfiltered.
 * 
 * This function calls the RE/MAX autocomplete API, picks the best match,
 * and builds the correct comma-separated location string.
 */
export async function resolveLocation(
    query: string,
    operacion: "venta" | "alquiler" = "venta"
): Promise<string | null> {
    if (!query || query.trim().length < 2) return null;

    // If context already looks like a valid RE/MAX ubi (contains ", VEN"), pass through
    if (query.includes(', VEN')) return query;

    try {
        const suggestions = await getLocationSuggestions(query, operacion);
        const features = suggestions?.data?.features;

        if (!features || features.length === 0) return null;

        // Pick the first result (highest relevance)
        const best = features[0];
        const placeName = best.placeName || best.text;
        const context = best.context || [];

        // Build the location string from context hierarchy
        // RE/MAX format: "Urbanización, Ciudad, Estado, VEN"
        const parts: string[] = [placeName];

        for (const ctx of context) {
            // Skip duplicate text, skip "cantidad" entries
            if (ctx.id === 'cantidad') continue;
            if (ctx.text === placeName) continue;
            if (!parts.includes(ctx.text)) {
                parts.push(ctx.text);
            }
        }

        // Ensure we end with VEN (country code), not full "Venezuela"
        const lastPart = parts[parts.length - 1];
        if (lastPart === 'Venezuela') {
            parts[parts.length - 1] = 'VEN';
        } else if (lastPart !== 'VEN') {
            parts.push('VEN');
        }

        const resolved = parts.join(', ');
        console.log(`[Scraper] Resolved location "${query}" → "${resolved}"`);
        return resolved;
    } catch (error) {
        console.warn(`[Scraper] Failed to resolve location "${query}":`, error);
        return null;
    }
}

/**
 * Main scraper function connecting to RE/MAX Venezuela to fetch property listings.
 * 
 * Note: Since RE/MAX uses a dynamic React SSR build, we parse the inline JSON data 
 * the server embeds in the HTML via parser.ts.
 */
export async function scrapeProperties(filters: SearchFilters): Promise<Property[]> {
    // Resolve the user's free-text location query to a valid RE/MAX ubi
    if (filters.ubi && !filters.ubi.includes(', VEN')) {
        const resolved = await resolveLocation(filters.ubi, filters.operacion || 'venta');
        if (resolved) {
            filters = { ...filters, ubi: resolved };
        }
        // If resolution fails we keep the original text — RE/MAX will just return all results
    }

    const targetUrl = buildSearchUrl(filters);
    const cacheKey = `listings_${targetUrl}`;

    // Use getCachedOrFetch to avoid smashing RE/MAX servers heavily
    return getCachedOrFetch<Property[]>(
        cacheKey,
        async () => {
            console.log(`[Scraper] Fetching RE/MAX URL: ${targetUrl}`);

            const response = await fetch(targetUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
                    'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache'
                },
                // Wait at max 10s
                signal: AbortSignal.timeout(10000)
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch properties. Status: ${response.status}`);
            }

            const html = await response.text();
            const listings = parsePropertyListings(html);

            return listings;
        },
        // Cache for 15 minutes
        15 * 60 * 1000
    );
}

/**
 * Fetches the specific property detail page by its slug (which includes the ID)
 * and parses the application/ld+json block.
 */
export async function scrapePropertyDetail(slug: string): Promise<Property | null> {
    // RE/MAX URL structure requires a type and operation, but using dummy values works
    // as long as the slug is matching the actual identifier
    const targetUrl = `https://www.remax.com.ve/inmuebles/apartamento/venta/${slug}`;
    const cacheKey = `detail_${slug}`;

    return getCachedOrFetch<Property | null>(
        cacheKey,
        async () => {
            console.log(`[Scraper] Fetching Detail URL: ${targetUrl}`);

            const response = await fetch(targetUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
                },
                signal: AbortSignal.timeout(10000)
            });

            if (!response.ok) {
                if (response.status === 404) return null;
                throw new Error(`Failed to fetch detail. Status: ${response.status}`);
            }

            const html = await response.text();
            const listings = parsePropertyListings(html);

            return listings.length > 0 ? listings[0] : null;
        },
        // Cache heavily (1 hour)
        60 * 60 * 1000
    );
}

/**
 * Fetches Autocomplete Location Suggestions directly from the RE/MAX internal JSON API
 */
export async function getLocationSuggestions(query: string, type: "venta" | "alquiler" = "venta"): Promise<any> {
    const OP_TYPE_MAP = {
        "venta": "183",
        "alquiler": "184"
    };

    const op = OP_TYPE_MAP[type];
    const encodedQuery = encodeURIComponent(query);
    const url = `https://www.remax.com.ve/api/buscador/ubicacion/autocompletar?q=${encodedQuery}&tipoOperacion=${op}`;

    return getCachedOrFetch(
        `autocomplete_${url}`,
        async () => {
            const response = await fetch(url, {
                headers: {
                    'Accept': 'application/json, text/plain, */*',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (!response.ok) throw new Error("Autocomplete API failed");

            return response.json();
        },
        // Cache this heavily (1 hour), cities don't change
        60 * 60 * 1000
    );
}
