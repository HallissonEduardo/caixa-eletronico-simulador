document.addEventListener("DOMContentLoaded", () => {
  initCarousel();
  initChecksumCopy();
});

function initCarousel() {
  const carousel = document.getElementById("system-carousel");
  const viewport = document.getElementById("carousel-viewport");
  const track = document.getElementById("carousel-track");
  const slides = Array.from(track.querySelectorAll(".carousel__slide"));
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  const dots = Array.from(document.querySelectorAll(".carousel__dot"));
  const counter = document.getElementById("carousel-counter");

  if (!slides.length) return;

  let currentIndex = 0;
  const totalSlides = slides.length;



  // Controle de arraste (mouse e toque via Pointer Events)
  let isDragging = false;
  let startX = 0;
  let deltaX = 0;
  const DRAG_THRESHOLD = 50; // Distância mínima em px para trocar de slide


  const updateCarousel = () => {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    counter.textContent = `${currentIndex + 1} / ${totalSlides}`;

    dots.forEach((dot, index) => {

      const active = index === currentIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });
  };



  const goToSlide = (index) => {
    // Loop contínuo entre a primeira e a última imagem
    currentIndex = (index + totalSlides) % totalSlides;
    updateCarousel();
  };

  // Navegação pelos botões
  prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1));
  nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1));

  // Navegação pelas bolinhas indicadoras
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const targetIndex = Number(dot.dataset.index);
      if (!Number.isNaN(targetIndex)) {
        goToSlide(targetIndex);
      }
    });
  });


  // Navegação pelas setas do teclado
  document.addEventListener("keydown", (event) => {
    const tagAtiva = document.activeElement?.tagName;
    if (tagAtiva === "INPUT" || tagAtiva === "TEXTAREA") return;

    if (event.key === "ArrowLeft") {
      goToSlide(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      goToSlide(currentIndex + 1);
    }
  });

  // Início do arraste com mouse ou dedo
  viewport.addEventListener("pointerdown", (event) => {

    // Ignora cliques diretamente nos botões de seta
    if (event.target.closest(".carousel__arrow")) return;

    isDragging = true;
    startX = event.clientX;
    deltaX = 0;
    viewport.classList.add("is-dragging");
    track.classList.add("is-dragging");
    viewport.setPointerCapture(event.pointerId);
  });


  // Movimento durante o arraste
  viewport.addEventListener("pointermove", (event) => {
    if (!isDragging) return;

    deltaX = event.clientX - startX;
    const baseOffset = -currentIndex * viewport.clientWidth;
    track.style.transform = `translateX(${baseOffset + deltaX}px)`;
  });


  // Finalização do arraste
  const finishDrag = (event) => {
    if (!isDragging) return;

    isDragging = false;
    viewport.classList.remove("is-dragging");
    track.classList.remove("is-dragging");


    if (viewport.hasPointerCapture(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId);
    }


    if (deltaX <= -DRAG_THRESHOLD) {
      goToSlide(currentIndex + 1);
    } else if (deltaX >= DRAG_THRESHOLD) {
      goToSlide(currentIndex - 1);
    } else {
      updateCarousel();
    }
  };

  viewport.addEventListener("pointerup", finishDrag);
  viewport.addEventListener("pointercancel", finishDrag);

  updateCarousel();
}

function initChecksumCopy() {
  const copyBtn = document.getElementById("copy-hash-btn");
  const hashElement = document.getElementById("sha256-hash");

  if (!copyBtn || !hashElement) return;

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(hashElement.textContent.trim());
      const originalText = copyBtn.textContent;
      copyBtn.textContent = "Copiado";

      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 1800);
    } catch (error) {
      console.error("Falha ao copiar SHA-256:", error);
      copyBtn.textContent = "Erro";
    }
  });
}
