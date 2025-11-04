document.querySelectorAll('.slider').forEach(slider => {
  const slides = slider.querySelector('.slides');
  const images = slides.querySelectorAll('img');
  let index = 0;

  const showSlide = (i) => {
    if (i < 0) index = images.length - 1;
    else if (i >= images.length) index = 0;
    else index = i;
    slides.style.transform = `translateX(${-index * 100}%)`;
  };

  slider.querySelector('.prev').addEventListener('click', () => showSlide(index - 1));
  slider.querySelector('.next').addEventListener('click', () => showSlide(index + 1));

  showSlide(0);
});
