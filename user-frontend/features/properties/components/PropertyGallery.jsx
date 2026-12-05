"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";

const PropertyGallery = ({ images = [] }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const visibleImages = images.slice(0, 5);

  const openGallery = (index) => {
    setSelectedIndex(index);
    setIsOpen(true);
  };

  const showPrevious = () => {
    setSelectedIndex((current) =>
      current === 0 ? images.length - 1 : current - 1,
    );
  };

  const showNext = () => {
    setSelectedIndex((current) =>
      current === images.length - 1 ? 0 : current + 1,
    );
  };

  if (!images.length) return null;

  return (
    <>
      <section className="relative w-full overflow-hidden rounded-xl md:rounded-2xl">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4 md:grid-rows-2 md:h-65 lg:h-80 xl:h-95">
          <button
            type="button"
            onClick={() => openGallery(0)}
            className="group relative h-65 overflow-hidden sm:col-span-2 sm:h-80 md:col-span-2 md:row-span-2 md:h-full"
          >
            <Image
              src={images[0]}
              alt="Property main image"
              fill
              priority
              sizes="(max-width: 639px) 100vw, (max-width: 767px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>

          {visibleImages.slice(1).map((image, index) => (
            <button
              type="button"
              key={`${image}-${index}`}
              onClick={() => openGallery(index + 1)}
              className="group relative hidden h-full min-h-0 overflow-hidden sm:block"
            >
              <Image
                src={image}
                alt={`Property image ${index + 2}`}
                fill
                sizes="(max-width: 1023px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          ))}
        </div>

        <div className="mt-2 flex gap-2 overflow-x-auto pb-1 sm:hidden">
          {visibleImages.slice(1).map((image, index) => (
            <button
              type="button"
              key={`${image}-${index}`}
              onClick={() => openGallery(index + 1)}
              className="relative h-20 min-w-28 flex-1 overflow-hidden rounded-lg"
            >
              <Image
                src={image}
                alt={`Property thumbnail ${index + 2}`}
                fill
                sizes="112px"
                className="object-cover"
              />
            </button>
          ))}
        </div>

        <Button
          variant="secondary"
          onClick={() => openGallery(0)}
          className="absolute bottom-3 right-3 h-9 gap-2 rounded-lg border border-gray-300 bg-white px-3 text-xs shadow-md hover:bg-gray-100 sm:bottom-4 sm:right-4 sm:h-10 sm:px-4 sm:text-sm"
        >
          <Images size={16} />
          <span className="sm:hidden">All photos ({images.length})</span>
          <span className="hidden sm:inline">
            Show all {images.length} photos
          </span>
        </Button>
      </section>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="flex h-dvh w-full max-w-none flex-col gap-3 rounded-none border-0 bg-black p-3 text-white sm:h-auto sm:max-w-5xl sm:rounded-xl sm:p-5">
          <DialogTitle className="text-sm font-medium">
            Property photos
          </DialogTitle>

          <DialogDescription className="sr-only">
            Browse all property photos
          </DialogDescription>

          <div className="relative flex min-h-0 flex-1 items-center justify-center sm:h-[65vh] sm:flex-none">
            <Image
              src={images[selectedIndex]}
              alt={`Property image ${selectedIndex + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />

            {images.length > 1 && (
              <>
                <Button
                  size="icon"
                  variant="secondary"
                  onClick={showPrevious}
                  className="absolute left-1 z-10 size-9 rounded-full sm:left-3 sm:size-11"
                  aria-label="Previous image"
                >
                  <ChevronLeft />
                </Button>

                <Button
                  size="icon"
                  variant="secondary"
                  onClick={showNext}
                  className="absolute right-1 z-10 size-9 rounded-full sm:right-3 sm:size-11"
                  aria-label="Next image"
                >
                  <ChevronRight />
                </Button>
              </>
            )}

            <div className="absolute bottom-3 z-10 rounded-full bg-black/70 px-4 py-2 text-xs sm:text-sm">
              {selectedIndex + 1} / {images.length}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PropertyGallery;
