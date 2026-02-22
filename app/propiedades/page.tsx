import Link from "next/link";
import { PropertyCard } from "@/components/property/PropertyCard";
import { scrapeProperties } from "@/lib/scraper/remax-scraper";
import { SearchFilters } from "@/lib/scraper/url-builder";
import { Search, MapPin, Filter, Home as HomeIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default async function PropiedadesPage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined };
}) {
    const params = await searchParams; // Next 15 awaits searchParams

    const page = typeof params.page === "string" ? parseInt(params.page) : 1;
    const operacion = (params.operacion === "alquiler" ? "alquiler" : "venta") as "venta" | "alquiler";
    const tipoStr = typeof params.tipo === "string" ? params.tipo : undefined;
    // Basic mapping of type string to scraper types if needed, but url-builder handles string mapping.

    // Default location to Anzoátegui (the state where Blanca operates)
    const ubi = typeof params.ubi === "string" && params.ubi.trim()
        ? params.ubi
        : "Anzoátegui, VEN";

    const filters: SearchFilters = {
        operacion,
        page,
        tipo: tipoStr || undefined,
        ubi,
    };

    let properties: any[] = [];
    try {
        properties = await scrapeProperties(filters);
    } catch (error) {
        console.error("Error scraping properties in search page", error);
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* 🚀 Search Header */}
            <div className="bg-remax-blue text-white pt-24 pb-12 px-4 shadow-md sticky top-0 z-40">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-display font-black mb-6">Explorar {operacion === 'venta' ? 'Propiedades en Venta' : 'Alquileres'}</h1>

                    <form className="bg-white p-2 rounded-2xl shadow-lg flex flex-col sm:flex-row gap-2" action="/propiedades" method="GET">
                        <input type="hidden" name="operacion" value={operacion} />
                        <div className="flex-1 flex items-center bg-gray-50 rounded-xl px-4 py-3 sm:py-0 border border-transparent focus-within:border-remax-blue transition-all">
                            <MapPin className="text-remax-red mr-3" size={20} />
                            <input
                                type="text"
                                name="ubi"
                                defaultValue={ubi}
                                placeholder="Ciudad, urbanización o estado..."
                                className="w-full bg-transparent border-none outline-none text-gray-800 font-medium"
                            />
                        </div>
                        <div className="sm:w-[220px] flex items-center bg-gray-50 rounded-xl px-4 py-3 sm:py-0 border border-transparent focus-within:border-remax-blue transition-all">
                            <HomeIcon className="text-remax-blue mr-3" size={20} />
                            <select name="tipo" defaultValue={tipoStr || ""} className="w-full bg-transparent border-none outline-none text-gray-800 font-medium">
                                <option value="">Cualquier tipo</option>
                                <option value="91">Apartamento</option>
                                <option value="92">Casa</option>
                                <option value="98">Townhouse</option>
                                <option value="94">Local</option>
                                <option value="95">Oficina</option>
                                <option value="96">Terreno</option>
                                <option value="97">Galpón</option>
                            </select>
                        </div>
                        <Button type="submit" size="lg" className="rounded-xl bg-remax-red hover:bg-remax-red-dark">
                            <Search className="mr-2" size={18} /> Buscar
                        </Button>
                    </form>
                </div>
            </div>

            {/* 🏡 Results Grid */}
            <div className="max-w-7xl mx-auto px-4 mt-12">
                <div className="flex justify-between items-center mb-8">
                    <p className="text-gray-600 font-medium text-lg">
                        <span className="font-bold text-gray-900">{properties.length}</span> inmuebles encontrados
                    </p>
                    <Button variant="outline" className="text-gray-600 border-gray-300">
                        <Filter className="mr-2" size={16} /> Más Filtros
                    </Button>
                </div>

                {properties.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-2xl border border-gray-100 shadow-sm">
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">No se encontraron propiedades</h3>
                        <p className="text-gray-500 mb-6">Intenta modificar tus filtros de búsqueda.</p>
                        <Link href="/propiedades" className="inline-flex h-10 items-center justify-center rounded-md bg-remax-blue px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-remax-blue/90 text-white">
                            Ver todo el catálogo
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {properties.map((prop: any) => (
                                <PropertyCard key={prop.id} property={prop} />
                            ))}
                        </div>

                        {/* Pagination */}
                        <div className="flex justify-center items-center gap-4 mt-12">
                            {page > 1 && (
                                <Link
                                    href={`/propiedades?operacion=${operacion}${tipoStr ? `&tipo=${tipoStr}` : ''}${ubi ? `&ubi=${ubi}` : ''}&page=${page - 1}`}
                                    className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-gray-700 hover:bg-accent hover:text-accent-foreground border-gray-300"
                                >
                                    Anterior
                                </Link>
                            )}

                            <span className="font-medium text-gray-600 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
                                Página {page}
                            </span>

                            {properties.length >= 24 && (
                                <Link
                                    href={`/propiedades?operacion=${operacion}${tipoStr ? `&tipo=${tipoStr}` : ''}${ubi ? `&ubi=${ubi}` : ''}&page=${page + 1}`}
                                    className="inline-flex h-10 items-center justify-center rounded-md bg-remax-blue hover:bg-remax-blue-dark px-4 py-2 text-sm font-medium text-white shadow"
                                >
                                    Siguiente
                                </Link>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
