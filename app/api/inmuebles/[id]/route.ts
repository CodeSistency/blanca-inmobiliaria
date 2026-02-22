import { NextResponse } from 'next/server';
import { scrapePropertyDetail } from '@/lib/scraper/remax-scraper';

// Enable non-edge nodejs runtime due to Cheerio requirements
export const runtime = 'nodejs';
// Revalidate every hour
export const revalidate = 3600;

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> } // In Next.js 15, params is a Promise
) {
    try {
        const resolvedParams = await params;
        const { id } = resolvedParams;

        if (!id) {
            return NextResponse.json({ error: 'Property slug is required' }, { status: 400 });
        }

        // We receive the full slug (eg. venta-de-apartamento-con-vista-al-mar-313688) as ID
        const property = await scrapePropertyDetail(id);

        if (!property) {
            return NextResponse.json({ error: 'Property not found' }, { status: 404 });
        }

        return NextResponse.json(property);
    } catch (error) {
        console.error(`[API] Error fetching property detail:`, error);
        return NextResponse.json(
            { error: 'Failed to fetch property details' },
            { status: 500 }
        );
    }
}
