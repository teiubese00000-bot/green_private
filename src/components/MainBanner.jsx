import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import bedroom from "../assets/01.png";
import sideboard from "../assets/02.png";
import diningRoom from "../assets/03.png";
import kitchen from "../assets/04.png";

const slides = [
  {
    image: bedroom,
    alt: "원목 침대와 협탁으로 꾸민 차분한 침실",
    position: "center 64%",
  },
  {
    image: sideboard,
    alt: "세로 결 무늬와 서랍이 있는 원목 수납장",
    position: "center 85%",
  },
  {
    image: diningRoom,
    alt: "원형 원목 테이블과 패브릭 의자가 있는 공간",
    position: "center 70%",
  },
  {
    image: kitchen,
    alt: "원목 아일랜드와 의자, 수납장으로 꾸민 주방",
    position: "center 65%",
  },
];
const slideInterval = 2000;

export default function MainBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const isAutoPlaying = !isPaused && !isHovered && !hasFocus;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event) => {
      if (event.matches) setIsPaused(true);
    };
    preference.addEventListener("change", handleChange);
    return () => preference.removeEventListener("change", handleChange);
  }, []);

  // 현재 번호가 바뀌면 4초를 다시 셉니다. 마우스·키보드 사용 중에는 자동 전환을 멈춥니다.
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, slideInterval);
    return () => window.clearInterval(timer);
  }, [activeIndex, isAutoPlaying]);

  const togglePlayback = () => {
    if (isPaused) {
      // 직접 재생을 선택하면 버튼에 마우스나 초점이 있어도 재생을 시작합니다.
      setIsPaused(false);
      setIsHovered(false);
      setHasFocus(false);
    } else {
      setIsPaused(true);
    }
  };

  const moveSlide = (direction) => {
    setActiveIndex(
      (index) => (index + direction + slides.length) % slides.length,
    );
  };

  return (
    <section
      className="main-banner"
      aria-labelledby="banner-title"
      aria-roledescription="캐러셀"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setIsHovered(false);
      }}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setHasFocus(false);
      }}
    >
      <h1 id="banner-title" className="banner-heading">
        FORMA HOME 가구 컬렉션
      </h1>
      <div
        className="banner-slides"
        aria-live={isAutoPlaying ? "off" : "polite"}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.image}
            className={
              index === activeIndex ? "banner-slide is-active" : "banner-slide"
            }
            role="group"
            aria-roledescription="슬라이드"
            aria-label={index + 1 + " / " + slides.length}
            aria-hidden={index !== activeIndex}
          >
            <img
              src={slide.image}
              alt={slide.alt}
              style={{ objectPosition: slide.position }}
              fetchPriority={index === 0 ? "high" : "auto"}
            />
          </div>
        ))}
      </div>
      <button
        className="banner-arrow banner-arrow--previous"
        type="button"
        aria-label="이전 슬라이드"
        onClick={() => moveSlide(-1)}
      >
        <ChevronLeft aria-hidden="true" />
      </button>
      <button
        className="banner-arrow banner-arrow--next"
        type="button"
        aria-label="다음 슬라이드"
        onClick={() => moveSlide(1)}
      >
        <ChevronRight aria-hidden="true" />
      </button>
      <div className="banner-toolbar">
        <div className="banner-dots" role="group" aria-label="슬라이드 선택">
          {slides.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              aria-label={index + 1 + "번 슬라이드 보기"}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
            >
              <span aria-hidden="true" />
            </button>
          ))}
        </div>
        <span className="banner-count" aria-hidden="true">
          {String(activeIndex + 1).padStart(2, "0")} / 04
        </span>
        <button
          className="banner-playback"
          type="button"
          aria-label={isPaused ? "자동 재생 시작" : "자동 재생 일시정지"}
          onClick={togglePlayback}
        >
          {isPaused ? (
            <Play aria-hidden="true" />
          ) : (
            <Pause aria-hidden="true" />
          )}
        </button>
      </div>
    </section>
  );
}
