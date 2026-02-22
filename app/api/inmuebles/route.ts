import { NextResponse } from 'next/server';
import { scrapeProperties } from '@/lib/scraper/remax-scraper';
import { SearchFilters } from '@/lib/scraper/url-builder';

// Enable non-edge nodejs runtime due to Cheerio requirements
export const runtime = 'nodejs';
export const revalidate = 900; // Allow Vercel to cache API route for 15min natively

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);

    // Extract all supported filters
    const filters: SearchFilters = {
        operacion: (searchParams.get("operacion") as "venta" | "alquiler") || "venta",
        tipo: searchParams.get("tipo") || undefined,
        ubi: searchParams.get("ubi") || undefined,
        page: parseInt(searchParams.get("page") || "1", 10),
        precioMin: searchParams.get("precioMin") || undefined,
        precioMax: searchParams.get("precioMax") || undefined,
        habitaciones: searchParams.get("habitaciones") || undefined,
        banos: searchParams.get("banos") || undefined,
        estacionamientos: searchParams.get("estacionamientos") || undefined,
        metraje: searchParams.get("metraje") || undefined,
        palabraClave: searchParams.get("palabraClave") || undefined,
    };

    try {
        const listings = await scrapeProperties(filters);

        // Add artificial delay here ONLY if debugging/UX simulating, omitted for prod speed.
        // Return standard pagination object shape
        return NextResponse.json({
            data: listings,
            meta: {
                page: filters.page,
                count: listings.length,
                hasMore: listings.length === 24, // Assuming RE/MAX loads 24 per page
                sourceUrl: `https://www.remax.com.ve/inmuebles/${filters.operacion}`
            }
        });

    } catch (error) {
        console.error("[API/Inmuebles] Error scraping properties:", error);
        return NextResponse.json(
            { error: "Failed to load properties", details: (error as Error).message },
            { status: 500 }
        );
    }
}
