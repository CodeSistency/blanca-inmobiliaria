import Link from 'next/link';
import { Button } from '../ui/Button';
import { Phone, Mail, MapPin } from 'lucide-react';

export default function Header() {
    return (
        <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-all duration-300">
            {/* Top Bar - Agent Contact Info */}
            <div className="bg-remax-blue text-white py-1.5 px-4 sm:px-8 text-xs font-medium tracking-wide flex justify-between items-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-blend-soft-light opacity-95">
                <div className="flex gap-4 sm:gap-6 items-center flex-wrap">
                    <a href="tel:+58123456789" className="flex items-center gap-1.5 hover:text-gold transition-colors">
                        <Phone size={12} />
                        <span>+58 (412) 555-0000</span>
                    </a>
                    <a href="mailto:contacto@blancainmobiliaria.com" className="hidden sm:flex items-center gap-1.5 hover:text-gold transition-colors">
                        <Mail size={12} />
                        <span>contacto@blancainmobiliaria.com</span>
                    </a>
                </div>
                <div className="flex items-center gap-2">
                    <MapPin size={12} className="text-gold" />
                    <span className="hidden sm:inline">RE/MAX Lider - Lechería, Anzoátegui</span>
                    <span className="sm:hidden">Lechería, Anzoátegui</span>
                </div>
            </div>

            {/* Main Navigation */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
                {/* Logo Area */}
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="flex flex-col">
                        <span className="font-display font-black text-2xl tracking-tighter text-gray-900 group-hover:text-remax-red transition-colors duration-300">
                            BLANCA
                        </span>
                        <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-gray-400 font-bold -mt-1 group-hover:text-remax-blue transition-colors">
                            asesor inmobiliario
                        </span>
                    </div>
                    <div className="h-8 w-[1px] bg-gray-200 mx-2 hidden sm:block"></div>
                    <div className="hidden sm:flex items-center font-display font-bold text-remax-red text-xl tracking-tight">
                        RE<span className="text-remax-blue">/</span>MAX
                    </div>
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden md:flex gap-8 items-center">
                    <Link href="/"><Button variant="nav">Inicio</Button></Link>
                    <Link href="/propiedades"><Button variant="nav">Propiedades</Button></Link>
                    <Link href="/servicios"><Button variant="nav">Servicios</Button></Link>
                    <Link href="/sobre-mi"><Button variant="nav">Sobre Mí</Button></Link>
                </nav>

                {/* CTA */}
                <div className="flex items-center gap-4">
                    <Button variant="primary" className="hidden md:inline-flex rounded-full px-6">
                        Contactar Ahora
                    </Button>

                    {/* Mobile Menu Button - simple placeholder for now */}
                    <button className="md:hidden flex flex-col gap-1.5 p-2 focus:outline-none">
                        <span className="block w-6 h-0.5 bg-gray-800 rounded-sm"></span>
                        <span className="block w-6 h-0.5 bg-gray-800 rounded-sm"></span>
                        <span className="block w-4 h-0.5 bg-remax-red rounded-sm ml-auto"></span>
                    </button>
                </div>
            </div>
        </header>
    );
}
