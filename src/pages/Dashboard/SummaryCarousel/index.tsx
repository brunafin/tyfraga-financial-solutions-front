import { useRef, useState, type ReactNode, type TouchEvent } from "react";

interface SummaryCarouselSlide {
  title: string;
  hideTitle?: boolean;
  content: ReactNode;
}

interface SummaryCarouselProps {
  slides: SummaryCarouselSlide[];
}

const SWIPE_THRESHOLD = 40;

const SummaryCarousel = ({ slides }: SummaryCarouselProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const goToSlide = (index: number) => {
    setActiveIndex(Math.min(Math.max(index, 0), slides.length - 1));
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0].clientX;
    touchStartY.current = event.touches[0].clientY;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const deltaX = event.changedTouches[0].clientX - touchStartX.current;
    const deltaY = event.changedTouches[0].clientY - touchStartY.current;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaX) < Math.abs(deltaY)) {
      return;
    }

    if (deltaX < 0) {
      goToSlide(activeIndex + 1);
      return;
    }

    goToSlide(activeIndex - 1);
  };

  return (
    <div
      role="region"
      aria-roledescription="carrossel"
      aria-label="Resumo da operação"
      className="rounded-md bg-white p-4 shadow-sm"
    >
      <div
        className="overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <section
              key={slide.title}
              aria-label={slide.title}
              aria-hidden={index !== activeIndex}
              className="w-full min-w-full shrink-0"
            >
              {!slide.hideTitle && (
                <h3 className="section-title mb-3">{slide.title}</h3>
              )}
              <div className="flex min-h-40 w-full items-center">{slide.content}</div>
            </section>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;

          return (
            <button
              key={slide.title}
              type="button"
              aria-label={`Ir para ${slide.title}`}
              aria-current={isActive ? "true" : undefined}
              onClick={() => goToSlide(index)}
              className={[
                "h-2 rounded-full transition-all",
                isActive ? "w-5 bg-primary" : "w-2 bg-primary/25",
              ].join(" ")}
            />
          );
        })}
      </div>
    </div>
  );
};

export default SummaryCarousel;
