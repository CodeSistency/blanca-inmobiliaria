export type TipoOperacion = "183" | "184"; // 183 = Venta, 184 = Alquiler (Asumido en base al comportamiento web)

// Mapeo entre slug de la URL y el ID interno que usa RE/MAX
export const TIPO_INMUEBLE_MAP: Record<string, string> = {
    apartamento: "91",
    casa: "92",
    terreno: "93",
    local: "94",
    oficina: "95",
    edificio: "96",
    galpon: "97",
    townhouse: "98",
    finca: "101",
    hacienda: "105",
};

export const BASE_URL = "https://www.remax.com.ve";
export const API_AUTOCOMPLETE_URL = "https://www.remax.com.ve/api/buscador/ubicacion/autocompletar";
