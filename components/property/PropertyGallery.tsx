"use client";

import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface PropertyGalleryProps {
    images: string[];
    title: string;
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    if (!images || images.length === 0) return null;

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedIndex((prev) => (prev !== null && prev < images.length - 1 ? prev + 1 : 0));
    };

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : images.length - 1));
    };

    return (
        <div className="w-full relative">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:h-[500px] overflow-hidden rounded-3xl" onClick={() => setSelectedIndex(0)}>
                {/* Main large image */}
                <div className="md:col-span-2 md:h-full h-[300px] relative cursor-pointer group overflow-hidden">
                    <img
                        src={images[0]}
                        alt={`${title} - 1`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                </div>

                {/* Next 2 images */}
                {images.slice(1, 4).map((img, index) => (
                    <div
                        key={index}
                        className={`cursor-pointer group relative overflow-hidden h-[150px] md:h-full ${index === 2 && images.length > 4 ? 'hidden md:block' : ''}`}
                        onClick={(e) => { e.stopPropagation(); setSelectedIndex(index + 1); }}
                    >
                        <img
                            src={img}
                            alt={`${title} - ${index + 2}`}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {index === 2 && images.length > 4 && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center transition-colors hover:bg-black/40">
                                <span className="text-white font-bold text-xl">+{images.length - 4} Fotos</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Lightbox Modal */}
            {selectedIndex !== null && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm"
                    onClick={() => setSelectedIndex(null)}
                >
                    <button
                        className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors"
                        onClick={(e) => { e.stopPropagation(); setSelectedIndex(null); }}
                    >
                        <X size={32} />
                    </button>

                    {images.length > 1 && (
                        <button
                            className="absolute left-4 md:left-8 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors backdrop-blur-md"
                            onClick={handlePrev}
                        >
                            <ChevronLeft size={24} />
                        </button>
                    )}

                    <img
                        src={images[selectedIndex]}
                        alt={`${title} - ${selectedIndex + 1}`}
                        className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />

                    {images.length > 1 && (
                        <button
                            className="absolute right-4 md:right-8 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors backdrop-blur-md"
                            onClick={handleNext}
                        >
                            <ChevronRight size={24} />
                        </button>
                    )}

                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/50 rounded-full text-white/90 font-medium text-sm backdrop-blur-md">
                        {selectedIndex + 1} / {images.length}
                    </div>
                </div>
            )}
        </div>
    );
}
