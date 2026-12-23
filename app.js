const FEATURED_IDS = [
  "sebu-pearl-preeclampsia",
  "ek210-line-following-car",
  "hair-cutting-robot",
  "me345-knot-today-adml"
];

let allProjects = [];
let activeContribution = "All";
let activeCourse = "All";
let carouselIndex = 0;
let carouselTimer = null;

function parseSortScore(timeline = "") {
  const lower = timeline.toLowerCase();
  // Match all 4-digit years and use the latest one for multi-semester ranges
  const years = [...lower.matchAll(/20\d{2}/g)].map((m) => parseInt(m[0], 10));
  const year = years.length ? Math.max(...years) : 0;

  let termWeight = 0;
  if (lower.includes("fall") || lower.includes("dec")) termWeight = 0.8;
  else if (lower.includes("summer")) termWeight = 0.5;
  else if (lower.includes("spring")) termWeight = 0.3;
  else termWeight = 0.6;

  // Keep in-progress capstone pinned at the very top
  if (lower.includes("in progress")) return year + termWeight + 1;
  return year + termWeight;
}

function renderCarousel(projects) {
  const track = document.getElementById("featured-carousel");
  const dotsWrap = document.getElementById("carousel-dots");
  if (!track || !dotsWrap) return;

  const featured = FEATURED_IDS
    .map((id) => projects.find((p) => p.id === id))
    .filter(Boolean);

  if (!featured.length) return;

  track.innerHTML = featured
    .map((p) => {
      const tags = (p.contributions || [])
        .map((c) => `<span class="tag tag-${c}">${c}</span>`)
        .join("");
      const mediaHtml = p.thumbnail
        ? `<img src="${p.thumbnail}" alt="${p.title}" />`
        : `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--muted);">No preview image</div>`;

      return `
        <a class="carousel-slide" href="project.html?id=${p.id}">
          <div class="carousel-slide-media">${mediaHtml}</div>
          <div class="carousel-slide-body">
            <span class="course-badge">${p.course}${p.timeline ? ` · ${p.timeline}` : ""}</span>
            <h3>${p.title}</h3>
            <p>${p.summary}</p>
            <div class="tags">${tags}</div>
          </div>
        </a>
      `;
    })
    .join("");

  dotsWrap.innerHTML = featured
    .map((_, i) => `<button class="carousel-dot ${i === 0 ? "active" : ""}" data-index="${i}" aria-label="Go to slide ${i + 1}"></button>`)
    .join("");

  const goTo = (idx) => {
    carouselIndex = (idx + featured.length) % featured.length;
    track.style.transform = `translateX(-${carouselIndex * 100}%)`;
    dotsWrap.querySelectorAll(".carousel-dot").forEach((d, i) => {
      d.classList.toggle("active", i === carouselIndex);
    });
  };

  const resetTimer = () => {
    clearInterval(carouselTimer);
    carouselTimer = setInterval(() => goTo(carouselIndex + 1), 6000);
  };

  document.getElementById("carousel-prev")?.addEventListener("click", () => {
    goTo(carouselIndex - 1);
    resetTimer();
  });
  document.getElementById("carousel-next")?.addEventListener("click", () => {
    goTo(carouselIndex + 1);
    resetTimer();
  });

  dotsWrap.querySelectorAll(".carousel-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      goTo(Number(dot.dataset.index));
      resetTimer();
    });
  });

  const viewport = document.querySelector(".carousel-viewport");
  viewport?.addEventListener("mouseenter", () => clearInterval(carouselTimer));
  viewport?.addEventListener("mouseleave", resetTimer);

  resetTimer();
}

function renderFilters(data) {
  const pillBar = document.getElementById("contribution-filters");
  const courseSelect = document.getElementById("course-filter");

  if (pillBar) {
    const items = ["All", ...(data.contributions || [])];
    pillBar.innerHTML = items
      .map((c) => `<button class="pill ${c === activeContribution ? "active" : ""}" data-contrib="${c}">${c}</button>`)
      .join("");

    pillBar.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeContribution = btn.dataset.contrib;
        pillBar.querySelectorAll(".pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderGrid();
      });
    });
  }

  if (courseSelect) {
    const courses = ["All", ...(data.courses || [])];
    courseSelect.innerHTML = courses.map((c) => `<option value="${c}">${c}</option>`).join("");
    courseSelect.addEventListener("change", () => {
      activeCourse = courseSelect.value;
      renderGrid();
    });
  }
}

function renderGrid() {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  const filtered = allProjects
    .filter((p) => {
      const matchContrib = activeContribution === "All" || (p.contributions || []).includes(activeContribution);
      const matchCourse = activeCourse === "All" || p.course === activeCourse;
      return matchContrib && matchCourse;
    })
    .sort((a, b) => parseSortScore(b.timeline) - parseSortScore(a.timeline));

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No projects match the selected filters.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((p) => {
      const tags = (p.contributions || [])
        .map((c) => `<span class="tag tag-${c}">${c}</span>`)
        .join("");
      const thumb = p.thumbnail
        ? `<img src="${p.thumbnail}" alt="${p.title}" />`
        : `<span>Preview coming soon</span>`;

      return `
        <a class="project-card-link" href="project.html?id=${p.id}">
          <article class="project-card">
            <div class="card-media">${thumb}</div>
            <div class="card-body">
              <span class="course-badge">${p.course}${p.timeline ? ` · ${p.timeline}` : ""}</span>
              <h3>${p.title}</h3>
              <p class="card-summary">${p.summary}</p>
              <div class="tags">${tags}</div>
            </div>
          </article>
        </a>
      `;
    })
    .join("");
}

async function init() {
  try {
    const res = await fetch("projects.json");
    const data = await res.json();
    allProjects = data.projects || [];
    renderCarousel(allProjects);
    renderFilters(data);
    renderGrid();
  } catch (err) {
    console.error("Failed to load projects.json", err);
  }
}

init();
