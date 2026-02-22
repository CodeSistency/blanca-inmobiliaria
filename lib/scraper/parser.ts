import * as cheerio from 'cheerio';
import { Property, PropertyFeature } from './remax-scraper';

/**
 * Parses the HTML returned from RE/MAX search results and extracts property listings.
 * 
 * NOTE: RE/MAX currently renders the listings via a React component and embeds the initial 
 * data in a `data-props` attribute. We parse this JSON for a much more robust extraction.
 * 
 * @param html String of HTML content returned from the RE/MAX site
 * @returns Array of parsed Property objects
 */
export function parsePropertyListings(html: string): Property[] {
    const properties: Property[] = [];

    if (!html) {
        return properties;
    }

    try {
        const $ = cheerio.load(html);

        // Attempt 1: Parse the JSON embedded in the React component `data-props` attr limit
        const reactNode = $('[data-react-component="MapaListadoInmuebles"]');
        const dataProps = reactNode.attr('data-props');

        if (dataProps) {
            // Cheerio beautifully decodes HTML entity encoding automatically via `.attr()`
            const json = JSON.parse(dataProps);

            if (json && json.inmuebles && Array.isArray(json.inmuebles)) {
                json.inmuebles.forEach((item: any) => {
                    // Add default image if none exist
                    const images = Array.isArray(item.imagenes) && item.imagenes.length > 0
                        ? item.imagenes
                        : (item.foto ? [item.foto] : ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80']);

                    // Get the readable title from URL slug (fallback for actual title)
                    let titleSlug = item.url ? item.url.split('/').pop() || '' : '';
                    // Remove ID from end if it exists (e.g. "mi-casa-12345")
                    titleSlug = titleSlug.replace(/-\d+$/, '');
                    // Replace dashes with spaces and capitalize words
                    const titleContent = titleSlug ? titleSlug.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : 'Propiedad';

                    const features: PropertyFeature[] = [];
                    if (item.nroHabitaciones) features.push({ type: 'habitacion', value: Number(item.nroHabitaciones), label: 'Hab' });
                    if (item.nroBanios) features.push({ type: 'bano', value: Number(item.nroBanios), label: 'Baños' });
                    if (item.nroEstacionamientos) features.push({ type: 'estacionamiento', value: Number(item.nroEstacionamientos), label: 'Puestos' });
                    if (item.areaConstruccion) features.push({ type: 'metros', value: Number(item.areaConstruccion), label: 'm²' });

                    properties.push({
                        id: item.codigoInmueblePublico?.toString() || item.id?.toString() || Math.random().toString(),
                        title: titleContent,
                        description: `Hermoso(a) ${item.tipoInmueble || 'inmueble'} en ${item.urbanizacion || 'excelente ubicación'}.`, // Fallback since API returns short descs
                        price: Number(item.precio || 0),
                        currency: 'USD',
                        operationType: item.operacion?.toLowerCase() === 'alquiler' ? 'alquiler' : 'venta',
                        propertyType: item.tipoInmueble || 'Desconocido',
                        location: {
                            estado: '', // Can be extracted if needed
                            ciudad: '',
                            urbanizacion: item.urbanizacion || 'Ubicación no especificada',
                            lat: item.latitud ? Number(item.latitud) : undefined,
                            lng: item.longitud ? Number(item.longitud) : undefined,
                        },
                        features: features,
                        images: images,
                        url: item.url,
                        agent: undefined // Only available in detail view
                    });
                });

                return properties;
            }
        }

        // Attempt 2: If we hit a detail page (e.g. from redirect), we parse application/ld+json
        const ldJsonScript = $('script[type="application/ld+json"]').text();
        if (ldJsonScript) {
            try {
                const jsonLd = JSON.parse(ldJsonScript);
                if (jsonLd['@type'] === 'Product') {
                    // Extract specific images from the DOM for the detail page gallery
                    const foundImages: string[] = [];
                    $('img').each((_, el) => {
                        const src = $(el).attr('src');
                        // Re/Max gallery images contain the property ID
                        if (src && src.includes('cdn.remax.com.ve') && src.includes(jsonLd.offers?.priceCurrency ? '/' : '')) {
                            // Heuristic: pick images that have /inmuebles_usados/
                            if (src.includes('/inmuebles_usados/')) {
                                if (!foundImages.includes(src)) {
                                    foundImages.push(src);
                                }
                            }
                        }
                    });

                    const price = jsonLd.offers?.price ? Number(jsonLd.offers.price) : 0;
                    const currency = jsonLd.offers?.priceCurrency || 'USD';

                    let habs = 0; let banos = 0; let size = 0;
                    if (jsonLd.isRelatedTo) {
                        habs = jsonLd.isRelatedTo.numberOfRooms || 0;
                        banos = jsonLd.isRelatedTo.numberOfBathroomsTotal || 0;
                        if (jsonLd.isRelatedTo.floorSize?.value) {
                            size = jsonLd.isRelatedTo.floorSize.value;
                        }
                    }

                    const features: PropertyFeature[] = [];
                    if (habs) features.push({ type: 'habitacion', value: habs, label: 'Hab' });
                    if (banos) features.push({ type: 'bano', value: banos, label: 'Baños' });
                    if (size) features.push({ type: 'metros', value: size, label: 'm²' });

                    // ID extraction from image URL since ld+json doesn't strictly have the ID unless in URL string
                    let idMatch = 'unknown';
                    if (foundImages.length > 0) {
                        const urlParts = foundImages[0].split('/');
                        idMatch = urlParts[urlParts.length - 2] || 'unknown'; // usually /inmuebles_usados/317226/...
                    }

                    // Filter out agent's other properties that RE/MAX bundles at the bottom of the page
                    const filteredImages = foundImages.filter(src => src.includes(`/${idMatch}/`));

                    properties.push({
                        id: idMatch,
                        title: jsonLd.name || 'Propiedad sin título',
                        description: jsonLd.description || '',
                        price,
                        currency,
                        operationType: jsonLd.name?.toLowerCase().includes('alquiler') ? 'alquiler' : 'venta',
                        propertyType: jsonLd.isRelatedTo?.['@type'] === 'Apartment' ? 'Apartamento' : 'Inmueble',
                        location: {
                            estado: '',
                            ciudad: '',
                            urbanizacion: jsonLd.isRelatedTo?.address?.addressLocality || 'Ubicación no especificada',
                        },
                        features,
                        images: filteredImages.length > 0 ? filteredImages : [jsonLd.image || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa'],
                        url: '/' + idMatch
                    });

                    return properties;
                }
            } catch (e) {
                console.warn("[Parser] Failed to parse LD+JSON for detail view", e);
            }
        }

        // Attempt 3: Fallback to old scraping approach if they switch away from React server props or change the component name
        console.warn("[Scraper] No React props found. Falling back to DOM parsing.");
        $('.grid-inmuebles-container .card, .grid-inmuebles-container .page-lista-inmuebles > div, [class*="card"]').each((_, el) => {
            // (This will be mostly empty due to current RE/MAX structure, but serves as fallback)
            const element = $(el);

            // Determine if valid card (basic heuristic)
            const hasImage = element.find('img').length > 0;
            if (!hasImage) return;

            const title = element.find('h2, h3, .card-title, .titulo, [class*="title"]').first().text().trim() || 'Propiedad sin título';

            let priceText = element.find('.precio, .price, [class*="price"]').first().text().trim();
            priceText = priceText.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.');
            const price = priceText ? parseFloat(priceText) : 0;

            const urlPath = element.find('a').first().attr('href') || '#';
            const url = urlPath.startsWith('http') ? urlPath : `https://www.remax.com.ve${urlPath.startsWith('/') ? '' : '/'}${urlPath}`;

            let idMatch = url.match(/-(\d+)$/);
            let id = idMatch ? idMatch[1] : '';
            if (!id) {
                id = element.attr('data-id') || element.attr('id') || `fallback-${Math.random().toString(36).substr(2, 9)}`;
            }

            const operationTypeRaw = element.find('[class*="badge"], [class*="etiqueta"], .operacion').text().toLowerCase();
            const operationType: 'venta' | 'alquiler' = operationTypeRaw.includes('alquiler') ? 'alquiler' : 'venta';

            const typeMatch = title.toLowerCase().match(/(apartamento|casa|terreno|oficina|local|galpón|townhouse)/i);
            const propertyType = typeMatch ? (typeMatch[1].charAt(0).toUpperCase() + typeMatch[1].slice(1)) : 'Inmueble';

            let locationRaw = element.find('.ubicacion, .location, [class*="location"]').text().trim();
            if (!locationRaw) {
                const titleParts = title.split(' en ');
                locationRaw = titleParts.length > 1 ? titleParts[1].trim() : 'Ubicación no especificada';
            }

            // Default images via fallback since the lazy load images might be empty 'src' if JS broke
            let imageUrl = element.find('img').attr('data-src') || element.find('img').attr('src');
            if (imageUrl && !imageUrl.startsWith('http')) {
                imageUrl = `https://www.remax.com.ve${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
            }

            const images: string[] = imageUrl && imageUrl.length > 5 && !imageUrl.includes('data:image')
                ? [imageUrl]
                : ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'];

            properties.push({
                id,
                title,
                description: `Hermoso ${propertyType.toLowerCase()} disponible para ${operationType}.`,
                price,
                currency: 'USD',
                operationType,
                propertyType,
                location: {
                    estado: '',
                    ciudad: '',
                    urbanizacion: locationRaw
                },
                features: [],
                images,
                url
            });
        });

    } catch (error) {
        console.error("[Parser] Error parsing HTML:", error);
    }

    return properties;
}
