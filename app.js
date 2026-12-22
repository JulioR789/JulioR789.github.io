let portfolioData = { courses: [], contributions: [], projects: [] };
let activeContribution = "All";
let activeCourse = "All";

const contributionFiltersEl = document.getElementById("contribution-filters");
const courseFilterEl = document.getElementById("course-filter");
const projectsGridEl = document.getElementById("projects-grid");
const projectCountEl = document.getElementById("project-count");
const modalEl = document.getElementById("project-modal");
const modalBodyEl = document.getElementById("modal-body");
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
        <article class="project-card" data-id="${p.id}">
          <div class="card-media">${thumb}</div>
          <div class="card-body">
            <span class="course-badge">${p.course}</span>
            <h3>${p.title}</h3>
            <p class="card-summary">${p.summary}</p>
            <div class="tags">${tags}</div>
          </div>
        </article>
      `;
    })
    .join("");
}

function openModal(projectId) {
  const project = portfolioData.projects.find((p) => p.id === projectId);
  if (!project) return;

  const mediaHtml = (project.media || [])
    .map((m) => {
      if (m.type === "youtube") {
        return `<iframe class="modal-video" src="${m.url}" allowfullscreen title="${m.caption || project.title}"></iframe>`;
      }
      if (m.type === "image") {
        return `<figure><img class="modal-image" src="${m.url}" alt="${m.caption || project.title}" />${
          m.caption ? `<figcaption class="muted" style="font-size:0.82rem;">${m.caption}</figcaption>` : ""
        }</figure>`;
      }
      return "";
    })
    .join("");

  const tags = (project.contributions || [])
    .map((c) => `<span class="tag tag-${c}">${c}</span>`)
    .join("");

  modalBodyEl.innerHTML = `
    <span class="course-badge">${project.course}${project.timeline ? ` · ${project.timeline}` : ""}</span>
    <h2 style="margin:0.35rem 0 0.75rem;">${project.title}</h2>
    <div class="tags" style="margin-bottom:1rem;">${tags}</div>
    ${mediaHtml}
    <div class="modal-section">
      <h4>Overview</h4>
      <p>${project.details || project.summary}</p>
    </div>
    ${
      project.role
        ? `<div class="modal-section"><h4>Role & Contributions</h4><p>${project.role}</p></div>`
        : ""
    }
    ${
      project.tools && project.tools.length
        ? `<div class="modal-section"><h4>Tools & Tech</h4><p class="muted">${project.tools.join(" · ")}</p></div>`
        : ""
    }
    ${
      project.outcomes
        ? `<div class="modal-section"><h4>Outcomes</h4><p>${project.outcomes}</p></div>`
        : ""
    }
  `;

  modalEl.classList.add("open");
  modalEl.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modalEl.classList.remove("open");
  modalEl.setAttribute("aria-hidden", "true");
  modalBodyEl.innerHTML = "";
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

  projectsGridEl.addEventListener("click", (e) => {
    const card = e.target.closest("[data-id]");
    if (!card) return;
    openModal(card.dataset.id);
  });

  modalEl.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close-modal")) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  copyEmailBtn.addEventListener("click", async () => {
    await navigator.clipboard.writeText("Julioreyes72879@gmail.com");
    const original = copyEmailBtn.textContent;
    copyEmailBtn.textContent = "Copied!";
    setTimeout(() => (copyEmailBtn.textContent = original), 1800);
  });
}

init();
