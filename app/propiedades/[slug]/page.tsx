import { scrapePropertyDetail } from "@/lib/scraper/remax-scraper";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { notFound } from "next/navigation";
import { MapPin, BedDouble, Bath, SquareStack, Home as HomeIcon, CalendarDays, PhoneCall, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

// Revalidate every hour
export const revalidate = 3600;

export default async function PropertyDetailPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const resolvedParams = await params;
    const { slug } = resolvedParams;

    const property = await scrapePropertyDetail(slug);

    if (!property) {
        notFound();
    }

    // Format currency
    const formattedPrice = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: property.currency,
        minimumFractionDigits: 0,
    }).format(property.price);

    return (
        <div className="bg-gray-50 min-h-screen pb-24">
            {/* Header Spacer for global layout */}
            <div className="pt-24 pb-8 bg-remax-blue/5">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="px-3 py-1 bg-white border border-gray-200 text-gray-700 text-sm font-bold uppercase rounded-full shadow-sm">
                                    {property.operationType}
                                </span>
                                <span className="px-3 py-1 bg-remax-red/10 text-remax-red text-sm font-bold uppercase rounded-full shadow-sm">
                                    {property.propertyType}
                                </span>
                            </div>
                            <h1 className="text-3xl md:text-5xl font-black text-gray-900 leading-tight">
                                {property.title}
                            </h1>
                            <div className="flex items-center text-gray-600 text-lg">
                                <MapPin className="mr-2 text-remax-blue flex-shrink-0" size={24} />
                                <span className="font-medium text-gray-800">{property.location.urbanizacion}</span>
                                {property.location.estado && (
                                    <span className="ml-2 text-gray-500">• {property.location.estado}</span>
                                )}
                            </div>
                        </div>

                        <div className="md:text-right">
                            <div className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Precio</div>
                            <div className="text-4xl md:text-5xl font-black text-remax-blue">{formattedPrice}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-8 mt-6">
                {/* Gallery */}
                <PropertyGallery images={property.images} title={property.title} />

                {/* Content Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-12">

                    {/* Main Details */}
                    <div className="lg:col-span-2 space-y-10">
                        {/* Features Row */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-wrap justify-around items-center gap-6">
                            {property.features.map((feature, i) => (
                                <div key={i} className="flex flex-col items-center flex-1 min-w-[100px] gap-2">
                                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-remax-red">
                                        {feature.type === "habitacion" && <BedDouble size={26} />}
                                        {feature.type === "bano" && <Bath size={26} />}
                                        {feature.type === "metros" && <SquareStack size={26} />}
                                        {feature.type === "estacionamiento" && <HomeIcon size={26} />}
                                    </div>
                                    <div className="text-center">
                                        <div className="text-xl font-bold text-gray-900">{feature.value}</div>
                                        <div className="text-sm text-gray-500 font-medium">{feature.label}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Description */}
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Descripción de la Propiedad</h2>
                            <div className="prose prose-lg text-gray-600 leading-relaxed max-w-none">
                                {property.description.split('\n').map((paragraph, i) => (
                                    <p key={i} className="mb-4 text-[17px]">{paragraph}</p>
                                ))}
                            </div>
                        </div>

                        {/* Highlights (Mock for aesthetics) */}
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Características Principales</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[
                                    "Excelente Condominio", "Ubicación Privilegiada", "Seguridad 24/7",
                                    "Listo para Habitar", "Diseño Moderno"
                                ].map((highlight, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <CheckCircle2 className="text-green-500" size={24} />
                                        <span className="text-gray-700 font-medium text-lg">{highlight}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar / Agent Info */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 sticky top-32">
                            <div className="text-center mb-6">
                                <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-4 overflow-hidden border-4 border-white shadow-md">
                                    <img src="/blanca.jpg" alt="Blanca Asesora" className="w-full h-full object-cover" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">Blanca Machado</h3>
                                <p className="text-remax-blue font-medium">Asesora Inmobiliaria RE/MAX</p>
                                <div className="flex justify-center items-center gap-2 mt-2 text-sm text-gray-500">
                                    <CalendarDays size={14} /> Respuesta en 1 hora
                                </div>
                            </div>

                            <div className="space-y-4">
                                <Button className="w-full h-14 text-lg rounded-2xl bg-remax-blue hover:bg-remax-blue-dark shadow-md text-white">
                                    Contactar por WhatsApp
                                </Button>
                                <Button variant="outline" className="w-full h-14 text-lg rounded-2xl border-gray-300 text-gray-700 hover:bg-gray-50">
                                    <PhoneCall size={20} className="mr-2" /> Agendar Visita
                                </Button>
                            </div>

                            <div className="mt-6 pt-6 border-t border-gray-100 text-center text-sm text-gray-500">
                                Al contactar aceptas los <a href="#" className="underline hover:text-remax-blue">términos de RE/MAX Venezuela</a>.
                                Código: <span className="font-mono bg-gray-100 px-2 py-1 rounded text-gray-800">{property.id}</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
