import { NextResponse } from 'next/server';
import { getLocationSuggestions } from '@/lib/scraper/remax-scraper';

// Use Edge functions where text parsing allows fast JSON return
export const runtime = 'nodejs';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const operacion = (searchParams.get('operacion') as "venta" | "alquiler") || "venta";

    if (!q || q.length < 2) {
        return NextResponse.json({ data: { features: [] } });
    }

    try {
        const data = await getLocationSuggestions(q, operacion);
        return NextResponse.json(data);
    } catch (error) {
        console.error("Error internally fetching autocomplete locations", error);
        return NextResponse.json({ error: "Failed to load locations" }, { status: 500 });
    }
}
