import Image from "next/image";
import Link from "next/link";
import { Bed, Bath, Car, Maximize, MapPin, Search } from "lucide-react";
import { Button } from "../ui/Button";
import { cn } from "@/lib/utils";
import type { Property, PropertyFeature } from "@/lib/scraper/remax-scraper";

export function PropertyCard({ property, className }: { property: Property; className?: string }) {
    const isVenta = property.operationType === "venta";

    // Formatting currency
    const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: property.currency || 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

    // Fallback ID/slug if URL is complicated
    const slugParts = property.url.split('/');
    const slug = slugParts[slugParts.length - 1] || property.id;
    const detailUrl = `/propiedades/${slug}`;

    const getFeature = (type: string) => property.features.find(f => f.type === type)?.value || 0;

    return (
        <div className={cn("group flex flex-col bg-white border border-gray-100/60 rounded-xl overflow-hidden shadow-sm hover:shadow-card-hover transition-all duration-500 ease-out transform hover:-translate-y-1 will-change-transform", className)}>
            {/* Image Section */}
            <Link href={detailUrl} className="relative h-[240px] w-full overflow-hidden block bg-gray-100">
                <Image
                    src={property.images && property.images.length > 0 ? property.images[0] : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop"}
                    alt={property.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105 ease-out"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />

                {/* Badges/Overlays */}
                <div className="absolute top-4 left-4 flex gap-2">
                    <span className="bg-remax-blue/95 backdrop-blur-sm text-white px-3 py-1 text-[0.65rem] font-bold uppercase tracking-widest rounded-sm shadow-md">
                        {isVenta ? "Venta" : "Alquiler"}
                    </span>
                    <span className="bg-white/95 backdrop-blur-sm text-gray-800 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-widest rounded-sm shadow-md">
                        {property.propertyType}
                    </span>
                </div>

                {/* RE/MAX Ribbon */}
                <div className="absolute top-4 right-[-32px] w-32 bg-remax-red/95 backdrop-blur-sm shadow-md text-white px-2 py-0.5 text-center text-[0.5rem] font-bold uppercase tracking-[0.2em] transform rotate-45">
                    RE/MAX
                </div>

                {/* Hover overlay gradients */}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            </Link>

            {/* Content Section */}
            <div className="flex flex-col flex-1 p-5 sm:p-6 lg:p-7 z-10 bg-white relative">
                <div className="mb-1 text-remax-blue font-bold text-2xl tracking-tighter transition-colors group-hover:text-remax-red-dark">
                    {formatter.format(property.price)}
                </div>

                <div className="flex items-center gap-1.5 text-gray-400 mb-3 line-clamp-1">
                    <MapPin size={14} className="text-remax-red shrink-0" />
                    <span className="text-xs font-semibold uppercase tracking-widest leading-none">
                        {property.location.urbanizacion}{property.location.ciudad ? `, ${property.location.ciudad}` : ''}
                    </span>
                </div>

                <Link href={detailUrl} className="block mb-4">
                    <h3 className="font-display font-bold text-gray-800 text-lg leading-snug line-clamp-2 min-h-[3rem] group-hover:text-remax-blue-dark transition-colors capitalize">
                        {property.title}
                    </h3>
                </Link>

                <div className="mt-auto grid grid-cols-4 border-t border-gray-100 pt-5 gap-2 flex-wrap">
                    <div className="flex flex-col items-center justify-center text-gray-500 hover:text-remax-blue transition-colors group/icon">
                        <Bed size={18} strokeWidth={1.5} className="mb-1.5 group-hover/icon:stroke-remax-blue transition-colors" />
                        <span className="text-[0.65rem] uppercase tracking-wider font-semibold">{getFeature('habitacion')} Hab</span>
                    </div>
                    <div className="flex flex-col items-center justify-center text-gray-500 hover:text-remax-blue transition-colors group/icon border-l border-gray-100">
                        <Bath size={18} strokeWidth={1.5} className="mb-1.5 group-hover/icon:stroke-remax-blue transition-colors" />
                        <span className="text-[0.65rem] uppercase tracking-wider font-semibold">{getFeature('bano')} Baños</span>
                    </div>
                    <div className="flex flex-col items-center justify-center text-gray-500 hover:text-remax-blue transition-colors group/icon border-l border-gray-100">
                        <Car size={18} strokeWidth={1.5} className="mb-1.5 group-hover/icon:stroke-remax-blue transition-colors" />
                        <span className="text-[0.65rem] uppercase tracking-wider font-semibold">{getFeature('estacionamiento')} Est</span>
                    </div>
                    <div className="flex flex-col items-center justify-center text-gray-500 hover:text-remax-blue transition-colors group/icon border-l border-gray-100">
                        <Maximize size={18} strokeWidth={1.5} className="mb-1.5 group-hover/icon:stroke-remax-blue transition-colors" />
                        <span className="text-[0.65rem] uppercase tracking-wider font-semibold">{getFeature('metros')} m²</span>
                    </div>
                </div>

                {/* View Details Float Button */}
                <Link href={detailUrl} className="absolute top-0 right-6 -translate-y-1/2 bg-white border border-gray-100 shadow-md h-12 w-12 rounded-full flex items-center justify-center text-remax-red transition-all duration-300 transform scale-0 group-hover:scale-100 hover:bg-remax-red hover:text-white z-20 hover:shadow-lg">
                    <Search size={20} strokeWidth={2.5} />
                </Link>
            </div>
        </div>
    );
}
