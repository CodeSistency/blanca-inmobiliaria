import { TIPO_INMUEBLE_MAP, BASE_URL } from "./constants";

export interface SearchFilters {
    operacion?: "venta" | "alquiler";
    tipo?: string; // slug, e.g. "apartamento"
    ubi?: string; // e.g. "Anzoátegui, VEN"
    page?: number;
    precioMin?: string;
    precioMax?: string;
    habitaciones?: string;
    banos?: string;
    metraje?: string;
    estacionamientos?: string;
    palabraClave?: string;
    q?: string; // General search or ID lookup
}

export function buildSearchUrl(filters: SearchFilters): string {
    const { operacion = "venta", tipo, page = 1 } = filters;

    // Base path varies based on whether a 'tipo' is selected
    // eg. /inmuebles/venta OR /inmuebles/apartamento/venta
    const basePath = tipo ? `/inmuebles/${tipo}/${operacion}` : `/inmuebles/${operacion}`;

    const url = new URL(`${BASE_URL}${basePath}`);

    // Append query parameters
    if (filters.ubi) url.searchParams.append("ubi", filters.ubi);
    if (page > 1) url.searchParams.append("page", page.toString());
    if (filters.precioMin) url.searchParams.append("precioMin", filters.precioMin);
    if (filters.precioMax) url.searchParams.append("precioMax", filters.precioMax);
    if (filters.habitaciones) url.searchParams.append("habitaciones", filters.habitaciones);
    if (filters.banos) url.searchParams.append("banos", filters.banos);
    if (filters.metraje) url.searchParams.append("metraje", filters.metraje);
    if (filters.estacionamientos) url.searchParams.append("estacionamientos", filters.estacionamientos);
    if (filters.palabraClave) url.searchParams.append("palabraClave", filters.palabraClave);
    if (filters.q) url.searchParams.append("q", filters.q);

    return url.toString();
}
