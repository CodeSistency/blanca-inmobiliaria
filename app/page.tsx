import Image from "next/image";
import Link from "next/link";
import { PropertyCard } from "@/components/property/PropertyCard";
import { scrapeProperties } from "@/lib/scraper/remax-scraper";
import { Button } from "@/components/ui/Button";
import { Search, MapPin, Navigation, Home as HomeIcon, Key, TrendingUp, Handshake } from "lucide-react";

// Enable revalidation Every 15 mins for the home page
export const revalidate = 900;

export default async function Home() {
  // Fetch real properties for the featured section
  let featuredProperties: any[] = [];
  try {
    const rawListings = await scrapeProperties({ operacion: "venta", ubi: "Anzoátegui, VEN" });
    featuredProperties = rawListings.slice(0, 3);
  } catch (error) {
    console.error("Error fetching featured properties:", error);
    // Silent fallback so the page doesn't crash if RE/MAX fails
  }

  return (
    <>
      {/* 🚀 Breathtaking Hero Section */}
      <section className="relative h-[90vh] min-h-[600px] w-full flex items-center justify-center overflow-hidden">
        {/* Background Layer with Parallax-like effect */}
        <div className="absolute inset-0 z-0 scale-105 transform origin-center animate-image-drift">
          <Image
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop"
            alt="Interior de lujo"
            fill
            className="object-cover"
            priority
          />
          {/* Gradients to ensure text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-gray-900/20 mix-blend-multiply" />
          <div className="absolute inset-0 bg-remax-blue/20 mix-blend-overlay" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 mt-16 text-center sm:text-left flex flex-col items-center sm:items-start">
          <span className="inline-block py-1.5 px-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold uppercase tracking-[0.2em] mb-6">
            Lujo • Confianza • Excelencia
          </span>
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-black text-white leading-[1.05] tracking-tighter max-w-4xl drop-shadow-xl mb-6">
            Eleva tu estilo <br /> de vida con <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-light to-gold">Blanca</span>.
          </h1>
          <p className="text-lg sm:text-xl text-gray-200 font-medium max-w-2xl mb-10 leading-relaxed drop-shadow-md">
            El mercado inmobiliario de Venezuela demanda precisión. Con el poder global de RE/MAX y atención hiper-personalizada, tu próxima inversión está garantizada.
          </p>

          {/* Elevated Search Bar */}
          <div className="w-full max-w-4xl bg-white/95 backdrop-blur-xl p-3 sm:p-4 rounded-2xl shadow-2xl flex flex-col sm:flex-row gap-3 border border-white/50">
            <div className="flex-1 flex items-center bg-gray-50 rounded-xl px-4 py-3 sm:py-0 border border-gray-200/60 focus-within:border-remax-blue focus-within:ring-2 focus-within:ring-remax-blue/20 transition-all">
              <MapPin className="text-remax-red mr-3" size={20} />
              <input
                type="text"
                placeholder="Ej. Lechería, Caracas, Valle Arriba..."
                className="w-full bg-transparent border-none outline-none text-gray-800 placeholder:text-gray-400 font-medium"
              />
            </div>
            <div className="sm:w-[200px] flex items-center bg-gray-50 rounded-xl px-4 py-3 sm:py-0 border border-gray-200/60 focus-within:border-remax-blue focus-within:ring-2 focus-within:ring-remax-blue/20 transition-all">
              <HomeIcon className="text-remax-blue mr-3" size={20} />
              <select className="w-full bg-transparent border-none outline-none text-gray-800 font-medium appearance-none cursor-pointer">
                <option value="91">Apartamento</option>
                <option value="92">Casa</option>
                <option value="98">Townhouse</option>
                <option value="94">Local</option>
              </select>
            </div>
            <Link href="/propiedades" className="sm:w-[150px]">
              <Button size="lg" className="w-full rounded-xl shadow-[0_8px_20px_rgba(190,35,43,0.3)] bg-remax-red hover:bg-remax-red-dark">
                BUSCAR
              </Button>
            </Link>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-white/60 text-[0.6rem] uppercase tracking-widest font-bold">Descubrir</span>
          <div className="w-0.5 h-8 bg-gradient-to-b from-white to-transparent rounded-full" />
        </div>
      </section>

      {/* 🌟 Propiedades Destacadas */}
      <section className="py-24 bg-gray-50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="text-remax-red font-bold uppercase tracking-[0.2em] text-sm mb-3">Portfolio Exclusivo</h2>
              <h3 className="font-display font-black text-4xl sm:text-5xl text-gray-900 tracking-tighter">Propiedades Destacadas</h3>
            </div>
            <Link href="/propiedades">
              <Button variant="outline" className="border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white rounded-full px-8">
                Ver Catálogo Completo
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProperties.map((prop: any) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>
      </section>

      {/* 💼 Blanca's Services */}
      <section className="py-24 bg-white relative border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-remax-blue font-bold uppercase tracking-[0.2em] text-sm mb-3">Servicios Inmobiliarios</h2>
            <h3 className="font-display font-black text-4xl sm:text-5xl text-gray-900 tracking-tighter mb-6">
              Experto Local. <br className="hidden sm:block" />Alcance Internacional.
            </h3>
            <p className="text-gray-500 text-lg leading-relaxed">
              Como asesora certificada RE/MAX, ofrezco un estándar de servicio inigualable. Más que transacciones, construimos relaciones de valor basadas en resultados excepcionales.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="group p-8 rounded-3xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 hover:shadow-xl transition-all duration-500">
              <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6 text-remax-blue group-hover:scale-110 group-hover:bg-remax-blue group-hover:text-white transition-all duration-300">
                <Search size={28} />
              </div>
              <h4 className="font-display font-bold text-xl text-gray-900 mb-3">Compra de Inmuebles</h4>
              <p className="text-gray-500 leading-relaxed text-sm">Encontramos la propiedad exacta que se ajusta a tú estilo de vida y requerimientos de inversión, filtrando rigurosamente el mercado.</p>
            </div>

            <div className="group p-8 rounded-3xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 hover:shadow-xl transition-all duration-500">
              <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6 text-remax-red group-hover:scale-110 group-hover:bg-remax-red group-hover:text-white transition-all duration-300">
                <TrendingUp size={28} />
              </div>
              <h4 className="font-display font-bold text-xl text-gray-900 mb-3">Venta Estratégica</h4>
              <p className="text-gray-500 leading-relaxed text-sm">Posicionamos tú inmueble con marketing del más alto nivel y la red RE/MAX para cerrar el trato al mejor precio del mercado.</p>
            </div>

            <div className="group p-8 rounded-3xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 hover:shadow-xl transition-all duration-500">
              <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6 text-gold group-hover:scale-110 group-hover:bg-gold group-hover:text-white transition-all duration-300">
                <Key size={28} />
              </div>
              <h4 className="font-display font-bold text-xl text-gray-900 mb-3">Alquiler Premium</h4>
              <p className="text-gray-500 leading-relaxed text-sm">Evaluación exhaustiva de perfiles e inquilinos corporativos para asegurar tú retorno de inversión con total tranquilidad y garantías.</p>
            </div>

            <div className="group p-8 rounded-3xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 hover:shadow-xl transition-all duration-500">
              <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6 text-gray-800 group-hover:scale-110 group-hover:bg-gray-800 group-hover:text-white transition-all duration-300">
                <Handshake size={28} />
              </div>
              <h4 className="font-display font-bold text-xl text-gray-900 mb-3">Asesoría Legal</h4>
              <p className="text-gray-500 leading-relaxed text-sm">Acompañamiento íntegro y revisión de toda la documentación legal para operaciones transparentes, seguras y sin contratiempos.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 🏙️ Stats / Social Proof */}
      <section className="py-24 bg-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-luminosity" />
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/10 text-center">
            <div className="flex flex-col">
              <span className="font-display font-black text-5xl md:text-6xl text-white mb-2">10+</span>
              <span className="text-gold uppercase tracking-widest text-[0.65rem] font-bold">Años de Experiencia</span>
            </div>
            <div className="flex flex-col">
              <span className="font-display font-black text-5xl md:text-6xl text-white mb-2">350+</span>
              <span className="text-remax-red uppercase tracking-widest text-[0.65rem] font-bold">Familias Felices</span>
            </div>
            <div className="flex flex-col">
              <span className="font-display font-black text-5xl md:text-6xl text-white mb-2">85+</span>
              <span className="text-remax-blue-light uppercase tracking-widest text-[0.65rem] font-bold">Oficinas Aliadas</span>
            </div>
            <div className="flex flex-col">
              <span className="font-display font-black text-5xl md:text-6xl text-white mb-2">#1</span>
              <span className="text-white uppercase tracking-widest text-[0.65rem] font-bold">Red Global (RE/MAX)</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
