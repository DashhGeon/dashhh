const navLinks = [...document.querySelectorAll(".nav-link")];
const sections = [...document.querySelectorAll(".section[id]")];
const playButton = document.querySelector("#playButton");
const progressBar = document.querySelector("#progressBar");
const likeButton = document.querySelector(".like-button");

const setActiveLink = (sectionId) => {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${sectionId}`;
    link.classList.toggle("active", isActive);
  });
};

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const visibleSection = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (visibleSection) {
      setActiveLink(visibleSection.target.id);
    }
  },
  {
    rootMargin: "-25% 0px -60%",
    threshold: [0, 0.2, 0.6],
  },
);

sections.forEach((section) => sectionObserver.observe(section));

let progress = 16;
let progressTimer;

const startProgress = () => {
  progressTimer = window.setInterval(() => {
    progress = progress >= 100 ? 0 : progress + 0.25;
    progressBar.style.width = `${progress}%`;
  }, 300);
};

playButton.addEventListener("click", () => {
  const isPlaying = playButton.classList.toggle("playing");
  playButton.setAttribute("aria-label", isPlaying ? "Pause" : "Play");

  window.clearInterval(progressTimer);
  if (isPlaying) {
    startProgress();
  }
});

likeButton.addEventListener("click", () => {
  const isLiked = likeButton.classList.toggle("liked");
  likeButton.setAttribute(
    "aria-label",
    isLiked ? "Remove like from this track" : "Like this track",
  );
});

document.querySelector("#year").textContent = new Date().getFullYear();
