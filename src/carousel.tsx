"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

export type CarouselImage = { src: string; caption: string; width?: number; height?: number };
export type ImageRenderProps = { src: string; alt: string; width: number; height: number; sizes: string; className?: string; loading?: "eager" | "lazy" };
export type CarouselClasses = Partial<Record<"root" | "rail" | "slide" | "trigger" | "image" | "caption" | "expandIcon" | "controls" | "arrow" | "backdrop" | "viewer" | "viewerImage" | "viewerCaption" | "viewerCount" | "viewerControl", string>>;
export type StarfruitCarouselProps = { name: string; images: CarouselImage[]; className?: string; classes?: CarouselClasses; showCaptions?: boolean; showViewerCaptions?: boolean; style?: CSSProperties; renderImage?: (props: ImageRenderProps) => ReactNode };
const join = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ");
const DefaultImage = (props: ImageRenderProps) => <img {...props} draggable={false} />;

export function StarfruitCarousel({ name, images, className, classes = {}, showCaptions = true, showViewerCaptions = true, style, renderImage = DefaultImage }: StarfruitCarouselProps) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    pointerId: number;
    startX: number;
    scrollLeft: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const updatePosition = () => {
      const distance = element.scrollWidth - element.clientWidth;
      setPosition(distance > 1 ? element.scrollLeft / distance : 1);
    };
    const observer = new ResizeObserver(updatePosition);
    observer.observe(element);
    updatePosition();
    return () => observer.disconnect();
  }, [images.length]);

  const scroll = (direction: number) => {
    const element = rail.current;
    if (!element) return;
    const slide = element.querySelector<HTMLElement>(".gallery-slide");
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({
      left: direction * ((slide?.offsetWidth ?? element.clientWidth * 0.8) + gap),
      behavior: "auto",
    });
  };
  const move = (step: number) =>
    setActive(
      (current) => (current + step + images.length) % images.length,
    );
  if (!images.length) return null;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <div className={join("starfruit-carousel gallery-shell", className, classes.root)} style={style}>
        <div
          className={join("gallery-rail", dragging ? "is-dragging" : undefined, classes.rail)}
          ref={rail}
          style={dragging ? { scrollSnapType: "none", scrollBehavior: "auto" } : undefined}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse" || event.button !== 0) return;
            drag.current = {
              pointerId: event.pointerId,
              startX: event.clientX,
              scrollLeft: event.currentTarget.scrollLeft,
              moved: false,
            };
          }}
          onPointerMove={(event) => {
            const gesture = drag.current;
            if (!gesture || gesture.pointerId !== event.pointerId || !event.buttons) return;
            const distance = event.clientX - gesture.startX;
            if (!gesture.moved && Math.abs(distance) <= 6) return;
            if (!gesture.moved) {
              gesture.moved = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              setDragging(true);
            }
            event.preventDefault();
            event.currentTarget.scrollLeft = gesture.scrollLeft - distance;
          }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId);
            }
            setDragging(false);
          }}
          onPointerCancel={() => {
            drag.current = null;
            setDragging(false);
          }}
          onLostPointerCapture={() => setDragging(false)}
          onDragStart={(event) => event.preventDefault()}
          onClickCapture={(event) => {
            if (drag.current?.moved && event.detail > 0) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              scroll(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
          onScroll={() => {
            const element = rail.current;
            if (element)
              setPosition(
                element.scrollLeft /
                  Math.max(1, element.scrollWidth - element.clientWidth),
              );
          }}
          aria-label={`${name} screenshots`}
          role="region"
          aria-roledescription="carousel"
          tabIndex={0}
        >
          {images.map((screenshot, index) => (
            <figure className={join("gallery-slide", classes.slide)} key={screenshot.src}>
              <DialogPrimitive.Trigger
                className={join("screenshot-button group", classes.trigger)}
                onClick={() => setActive(index)}
                aria-label={`Enlarge ${screenshot.caption}`}
              >
                <div className={join("screenshot-image", classes.image)}>
                  {renderImage({
                    src: screenshot.src,
                    alt: `${name}: ${screenshot.caption}`,
                    width: screenshot.width ?? 1996,
                    height: screenshot.height ?? 1248,
                    sizes: "(max-width: 600px) 87vw, (max-width: 1030px) 80vw, 820px",
                    loading: index === 0 ? "eager" : "lazy",
                  })}
                  <span className={join("expand-icon", classes.expandIcon)}>
                    <Expand size={17} />
                  </span>
                </div>
              </DialogPrimitive.Trigger>
              {showCaptions && <figcaption className={classes.caption}>{screenshot.caption}</figcaption>}
            </figure>
          ))}
        </div>
        {images.length > 1 && (
          <div className={join("gallery-controls", classes.controls)}>
            <button
              type="button"
              className={join("gallery-arrow", classes.arrow)}
              disabled={position < 0.01}
              aria-label={`Previous ${name} screenshots`}
              onClick={() => scroll(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              className={join("gallery-arrow", classes.arrow)}
              disabled={position > 0.99}
              aria-label={`Next ${name} screenshots`}
              onClick={() => scroll(1)}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={join("screenshot-backdrop", classes.backdrop)} />
        <DialogPrimitive.Popup
          className={join("screenshot-viewer", classes.viewer)}
          onClick={(event) => {
            const target = event.target;
            if (
              target instanceof Element &&
              !target.closest(".viewer-image, .viewer-control, .viewer-caption")
            ) {
              setOpen(false);
            }
          }}
          onKeyDown={(event) => {
            if (
              images.length > 1 &&
              (event.key === "ArrowLeft" || event.key === "ArrowRight")
            ) {
              event.preventDefault();
              move(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          <DialogPrimitive.Title className="sr-only">{name} screenshots</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Use the arrow keys to browse and Escape to close.
          </DialogPrimitive.Description>
          <DialogPrimitive.Close className={join("viewer-control viewer-close", classes.viewerControl)} aria-label="Close screenshot viewer">
            <X size={24} aria-hidden="true" />
          </DialogPrimitive.Close>
          <figure className="viewer-figure">
            <div className="viewer-stage">
              {renderImage({
                src: images[active].src,
                alt: images[active].caption,
                width: images[active].width ?? 1996,
                height: images[active].height ?? 1248,
                sizes: "100vw",
                className: join("viewer-image", classes.viewerImage),
              })}
            </div>
            {showViewerCaptions && <figcaption className={join("viewer-caption", classes.viewerCaption)} aria-live="polite" aria-atomic="true">
              <span className={join("viewer-count", classes.viewerCount)}>{active + 1} / {images.length}</span>
              <span>{images[active].caption}</span>
            </figcaption>}
          </figure>
          {images.length > 1 && (
            <>
              <button className={join("viewer-control viewer-previous", classes.viewerControl)} aria-label="Previous screenshot" onClick={() => move(-1)}>
                <ArrowLeft size={22} aria-hidden="true" />
              </button>
              <button className={join("viewer-control viewer-next", classes.viewerControl)} aria-label="Next screenshot" onClick={() => move(1)}>
                <ArrowRight size={22} aria-hidden="true" />
              </button>
            </>
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
