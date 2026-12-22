let portfolioData = { courses: [], contributions: [], projects: [] };
let activeContribution = "All";
let activeCourse = "All";

const contributionFiltersEl = document.getElementById("contribution-filters");
const courseFilterEl = document.getElementById("course-filter");
const projectsGridEl = document.getElementById("projects-grid");
const projectCountEl = document.getElementById("project-count");
const copyEmailBtn = document.getElementById("copy-email-btn");

async function init() {
  const res = await fetch("projects.json");
  portfolioData = await res.json();

  renderContributionFilters();
  renderCourseDropdown();
  renderProjects();
  bindEvents();
}

function renderContributionFilters() {
  const options = ["All", ...portfolioData.contributions];
  contributionFiltersEl.innerHTML = options
    .map(
      (opt) =>
        `<button type="button" class="pill ${opt === activeContribution ? "active" : ""}" data-contrib="${opt}">${opt}</button>`
    )
    .join("");
}

function renderCourseDropdown() {
  const options = ["All", ...portfolioData.courses];
  courseFilterEl.innerHTML = options
    .map((course) => `<option value="${course}">${course === "All" ? "All Classes & Categories" : course}</option>`)
    .join("");
}

function getFilteredProjects() {
  return portfolioData.projects.filter((p) => {
    const matchesContribution =
      activeContribution === "All" || (p.contributions || []).includes(activeContribution);
    const matchesCourse = activeCourse === "All" || p.course === activeCourse;
    return matchesContribution && matchesCourse;
  });
}

function renderProjects() {
  const filtered = getFilteredProjects();
  projectCountEl.textContent = `Showing ${filtered.length} project${filtered.length === 1 ? "" : "s"}`;

  if (filtered.length === 0) {
    projectsGridEl.innerHTML = `
      <div class="empty-state">
        <p>No projects added for this filter yet. We'll populate these class by class next.</p>
      </div>
    `;
    return;
  }

  projectsGridEl.innerHTML = filtered
    .map((p) => {
      const thumb = p.thumbnail
        ? `<img src="${p.thumbnail}" alt="${p.title}" loading="lazy" />`
        : `<span>Media Placeholder</span>`;

      const tags = (p.contributions || [])
        .map((c) => `<span class="tag tag-${c}">${c}</span>`)
        .join("");

      return `
        <a class="project-card project-card-link" href="project.html?id=${encodeURIComponent(p.id)}">
          <div class="card-media">${thumb}</div>
          <div class="card-body">
            <span class="course-badge">${p.course}</span>
            <h3>${p.title}</h3>
            <p class="card-summary">${p.summary}</p>
            <div class="tags">${tags}</div>
          </div>
        </a>
      `;
    })
    .join("");
}

function bindEvents() {
  contributionFiltersEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-contrib]");
    if (!btn) return;
    activeContribution = btn.dataset.contrib;
    document.querySelectorAll(".pill").forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");
    renderProjects();
  });

  courseFilterEl.addEventListener("change", (e) => {
    activeCourse = e.target.value;
    renderProjects();
  });

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      await navigator.clipboard.writeText("Julioreyes72879@gmail.com");
      const original = copyEmailBtn.textContent;
      copyEmailBtn.textContent = "Copied!";
      setTimeout(() => (copyEmailBtn.textContent = original), 1800);
    });
  }
}

init();
