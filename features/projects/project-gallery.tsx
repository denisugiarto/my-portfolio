"use client";

import { urlFor } from "@/lib/sanity";
import Image from "next/image";
import { useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProjectGalleryProps {
  images: any[];
  title: string;
}

export default function ProjectGallery({ images, title }: ProjectGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  const openModal = (index: number) => {
    setSelectedImage(index);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  const nextImage = () => {
    if (selectedImage !== null) {
      setSelectedImage((prev) => (prev! + 1) % images.length);
    }
  };

  const prevImage = () => {
    if (selectedImage !== null) {
      setSelectedImage((prev) => (prev! - 1 + images.length) % images.length);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight") nextImage();
    if (e.key === "ArrowLeft") prevImage();
  };

  if (!images || images.length === 0) return null;

  return (
    <div className="mb-12">
      <h3 className="label">
        Gallery
      </h3>

      {/* Gallery Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {images.map((image, index) => (
          <div
            key={index}
            className="group cursor-pointer overflow-hidden rounded-[20px] border border-[rgba(17,17,17,.08)] bg-paper-2"
            onClick={() => openModal(index)}
          >
            <Image
              src={urlFor(image).width(400).height(300).url()}
              alt={`${title} - Image ${index + 1}`}
              width={400}
              height={300}
              className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              loading="lazy"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
        ))}
      </div>

      {/* Modal */}
      {selectedImage !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/95"
          onClick={closeModal}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <div className="relative flex max-h-[90vh] max-w-[90vw] flex-col items-center justify-center pt-8">
            {/* Close Button */}
            <Button
              type="button"
              onClick={closeModal}
              className="absolute -top-16 right-0 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-paper-2 text-ink hover:bg-hot"
            >
              <X size={24} />
            </Button>

            {/* Navigation Buttons */}
            {images.length > 1 && (
              <>
                <Button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prevImage();
                  }}
                  className="absolute -left-16 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-paper-2 text-ink hover:bg-hot sm:left-4"
                >
                  <ChevronLeft size={28} />
                </Button>
                <Button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    nextImage();
                  }}
                  className="absolute -right-16 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-paper-2 text-ink hover:bg-hot sm:right-4"
                >
                  <ChevronRight size={28} />
                </Button>
              </>
            )}

            {/* Image */}
            <div className="overflow-hidden rounded-[20px] bg-ink p-2 md:p-3">
              <Image
                src={urlFor(images[selectedImage])
                  .width(1200)
                  .height(800)
                  .url()}
                alt={`${title} - Image ${selectedImage + 1}`}
                width={1200}
                height={800}
                className="max-h-[75vh] max-w-[80vw] bg-background object-contain sm:max-w-[85vw]"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* Image Counter */}
            {images.length > 1 && (
              <div className="absolute -bottom-14 left-1/2 -translate-x-1/2 rounded-full bg-paper-2 px-4 py-1 font-mono text-sm text-ink">
                {selectedImage + 1} / {images.length}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
