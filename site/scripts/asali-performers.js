(function () {
  const slideshow = document.querySelector("[data-performer-slideshow]");
  if (!slideshow) {
    return;
  }

  const slides = Array.from(slideshow.querySelectorAll("[data-slideshow-slide]"));
  const prevButton = slideshow.querySelector("[data-slideshow-prev]");
  const nextButton = slideshow.querySelector("[data-slideshow-next]");
  const dotsRoot = slideshow.querySelector("[data-slideshow-dots]");
  const status = slideshow.querySelector("[data-slideshow-status]");
  const viewport = slideshow.querySelector("[data-slideshow-viewport]");

  if (!slides.length || !prevButton || !nextButton || !dotsRoot || !status || !viewport) {
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const autoplayMs = 5500;
  let index = 0;
  let timer = null;
  let touchStartX = 0;
  let paused = false;

  function captionFor(slide) {
    const caption = slide.querySelector("figcaption");
    return caption ? caption.textContent.trim() : "Performer";
  }

  function preload(nextIndex) {
    const slide = slides[nextIndex];
    if (!slide) {
      return;
    }
    const image = slide.querySelector("img");
    if (image && image.loading === "lazy") {
      image.loading = "eager";
    }
  }

  function render() {
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === index;
      slide.classList.toggle("is-active", isActive);
      slide.hidden = !isActive;
      slide.setAttribute("aria-hidden", isActive ? "false" : "true");
    });

    const dots = Array.from(dotsRoot.querySelectorAll("[data-slideshow-dot]"));
    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === index;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", isActive ? "true" : "false");
      dot.tabIndex = isActive ? 0 : -1;
    });

    status.textContent = index + 1 + " of " + slides.length + " · " + captionFor(slides[index]);
    preload((index + 1) % slides.length);
  }

  function goTo(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    render();
  }

  function stopAutoplay() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function startAutoplay() {
    stopAutoplay();
    if (reduceMotion || paused || slides.length < 2) {
      return;
    }
    timer = window.setInterval(function () {
      goTo(index + 1);
    }, autoplayMs);
  }

  function pause() {
    paused = true;
    stopAutoplay();
  }

  function resume() {
    paused = false;
    startAutoplay();
  }

  slides.forEach(function (slide, slideIndex) {
    const name = captionFor(slide);
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "performer-slideshow__dot";
    dot.setAttribute("data-slideshow-dot", String(slideIndex));
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", name);
    dot.addEventListener("click", function () {
      goTo(slideIndex);
      startAutoplay();
    });
    dotsRoot.appendChild(dot);
  });

  prevButton.addEventListener("click", function () {
    goTo(index - 1);
    startAutoplay();
  });

  nextButton.addEventListener("click", function () {
    goTo(index + 1);
    startAutoplay();
  });

  slideshow.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
      startAutoplay();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
      startAutoplay();
    }
  });

  slideshow.addEventListener("mouseenter", pause);
  slideshow.addEventListener("mouseleave", resume);
  slideshow.addEventListener("focusin", pause);
  slideshow.addEventListener("focusout", function (event) {
    if (!slideshow.contains(event.relatedTarget)) {
      resume();
    }
  });

  viewport.addEventListener(
    "touchstart",
    function (event) {
      if (!event.changedTouches.length) {
        return;
      }
      touchStartX = event.changedTouches[0].clientX;
      pause();
    },
    { passive: true }
  );

  viewport.addEventListener(
    "touchend",
    function (event) {
      if (!event.changedTouches.length) {
        resume();
        return;
      }
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 40) {
        goTo(deltaX < 0 ? index + 1 : index - 1);
      }
      resume();
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAutoplay();
    } else if (!paused) {
      startAutoplay();
    }
  });

  slideshow.classList.add("is-ready");
  slideshow.tabIndex = 0;
  render();
  startAutoplay();
})();
