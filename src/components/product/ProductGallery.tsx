import { useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { WCImage } from '../../lib/types';

interface ProductGalleryProps {
  images: WCImage[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const hasImages = images.length > 0;
  const activeImage = hasImages ? images[activeIdx] : null;

  const prev = () => setActiveIdx(i => Math.max(0, i - 1));
  const next = () => setActiveIdx(i => Math.min(images.length - 1, i + 1));

  return (
    <>
      <div className="flex flex-col gap-3">
        {/* Main image */}
        <div className="relative aspect-square bg-gray-100 rounded-2xl overflow-hidden group">
          {activeImage ? (
            <img
              src={activeImage.src}
              alt={activeImage.alt || productName}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-6xl">🎈</div>
          )}

          {/* Zoom button */}
          {activeImage && (
            <button
              onClick={() => setLightboxOpen(true)}
              className="absolute top-3 right-3 bg-white/80 backdrop-blur-sm rounded-full p-2 shadow opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Zoom image"
            >
              <ZoomIn className="h-4 w-4 text-gray-700" />
            </button>
          )}

          {/* Arrow navigation for mobile swipe */}
          {images.length > 1 && (
            <>
              <button
                onClick={prev}
                disabled={activeIdx === 0}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm rounded-full p-1.5 shadow disabled:opacity-30 hover:bg-white transition-colors"
              >
                <ChevronLeft className="h-4 w-4 text-gray-700" />
              </button>
              <button
                onClick={next}
                disabled={activeIdx === images.length - 1}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm rounded-full p-1.5 shadow disabled:opacity-30 hover:bg-white transition-colors"
              >
                <ChevronRight className="h-4 w-4 text-gray-700" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setActiveIdx(i)}
                className={cn(
                  'flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all',
                  activeIdx === i
                    ? 'border-party-pink shadow-sm'
                    : 'border-transparent hover:border-gray-300',
                )}
              >
                <img
                  src={img.src}
                  alt={img.alt || `${productName} view ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && activeImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 bg-white/20 text-white rounded-full p-2 hover:bg-white/30 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={activeImage.src}
            alt={activeImage.alt || productName}
            className="max-w-full max-h-[90vh] object-contain rounded-xl"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
