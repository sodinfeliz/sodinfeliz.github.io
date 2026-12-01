// The steps' phone: whichever step is nearest the middle of the screen decides which picture the phone shows.
(() => {
  const steps = [...document.querySelectorAll(".step")];
  const shots = [...document.querySelectorAll(".sticky .fade")];
  if (!steps.length || !("IntersectionObserver" in window)) return;
  const show = (i) => {
    steps.forEach((s, n) => s.classList.toggle("on", n === i));
    shots.forEach((s, n) => s.classList.toggle("on", n === i));
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) show(steps.indexOf(e.target)); });
  }, { rootMargin: "-45% 0px -45% 0px" });
  steps.forEach((s) => io.observe(s));
})();
