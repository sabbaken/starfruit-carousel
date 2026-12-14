"use client";
import Image from "next/image";
import { StarfruitCarousel } from "./carousel.js";
import type { ImageRenderProps, StarfruitCarouselProps } from "./carousel.js";

export function NextStarfruitCarousel(props: Omit<StarfruitCarouselProps, "renderImage">) {
  return <StarfruitCarousel {...props} renderImage={(image: ImageRenderProps) => <Image {...image} draggable={false} />} />;
}
export type { CarouselImage, CarouselClasses, StarfruitCarouselProps } from "./carousel.js";
