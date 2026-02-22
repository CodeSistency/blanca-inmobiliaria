import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-white pt-20 pb-10 relative overflow-hidden">
            {/* Decorative large logo in background */}
            <div className="absolute -bottom-24 -right-24 text-[15rem] font-display font-black text-white/5 select-none pointer-events-none tracking-tighter mix-blend-overlay">
                RE/MAX
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

                    <div className="space-y-6">
                        <div className="flex flex-col">
                            <span className="font-display font-black text-3xl tracking-tighter text-white">
                                BLANCA
                            </span>
                            <span className="font-sans text-xs uppercase tracking-[0.2em] text-gray-400 font-bold">
                                asesor inmobiliario
                            </span>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                            Tu aliado estratégico y de confianza en el mercado inmobiliario de Venezuela. Especialista en compra, venta y alquiler de inmuebles residenciales y comerciales.
                        </p>
                        <div className="font-display font-bold text-2xl tracking-tight text-white flex items-center gap-1">
                            Asociada a RE<span className="text-remax-red">/</span><span className="text-remax-blue">MAX</span> Lider
                        </div>
                    </div>

                    <div>
                        <h4 className="font-display font-bold text-lg mb-6 tracking-wide text-white">Enlaces Rápidos</h4>
                        <ul className="space-y-4 text-sm text-gray-400">
                            <li><Link href="/" className="hover:text-gold transition-colors">Inicio</Link></li>
                            <li><Link href="/propiedades" className="hover:text-gold transition-colors">Catálogo de Inmuebles</Link></li>
                            <li><Link href="/servicios" className="hover:text-gold transition-colors">Servicios Inmobiliarios</Link></li>
                            <li><Link href="/sobre-mi" className="hover:text-gold transition-colors">Conoce a Blanca</Link></li>
                            <li><Link href="/contacto" className="hover:text-gold transition-colors">Contacto Directo</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-display font-bold text-lg mb-6 tracking-wide text-white">Inmuebles</h4>
                        <ul className="space-y-4 text-sm text-gray-400">
                            <li><Link href="/propiedades?tipo=apartamento" className="hover:text-white transition-colors">Apartamentos en Venta</Link></li>
                            <li><Link href="/propiedades?tipo=casa" className="hover:text-white transition-colors">Casas y Townhouses</Link></li>
                            <li><Link href="/propiedades?tipo=local" className="hover:text-white transition-colors">Locales Comerciales</Link></li>
                            <li><Link href="/propiedades?operacion=alquiler" className="hover:text-white transition-colors">Propiedades en Alquiler</Link></li>
                            <li><Link href="/propiedades?destacados=true" className="hover:text-white transition-colors">Oportunidades Destacadas</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-display font-bold text-lg mb-6 tracking-wide text-white">Contáctame</h4>
                        <ul className="space-y-4 text-sm text-gray-400">
                            <li className="flex items-start gap-3">
                                <span className="mt-1 text-remax-red">📍</span>
                                <span>Av. Principal de Lechería, C.C. Plaza Mayor, Piso 1, Local 45.<br />Lechería, edo. Anzoátegui.</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="text-remax-red">📞</span>
                                <a href="tel:+5812345678" className="hover:text-white transition-colors">+58 (412) 555-0000</a>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="text-remax-red">✉️</span>
                                <a href="mailto:contacto@blancainmobiliaria.com" className="hover:text-white transition-colors">contacto@blancainmobiliaria.com</a>
                            </li>
                        </ul>
                    </div>

                </div>

                <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
                    <p>© {new Date().getFullYear()} Blanca Inmobiliaria. Todos los derechos reservados.</p>
                    <div className="flex gap-4">
                        Cada oficina RE/MAX es de propiedad y operación independiente.
                    </div>
                </div>
            </div>
        </footer>
    );
}
