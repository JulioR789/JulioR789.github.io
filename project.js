async function loadProject() {
  const container = document.getElementById("project-detail");
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get("id");

  if (!projectId) {
    container.innerHTML = `
      <h2>Project not specified</h2>
      <p class="muted" style="margin-top:0.5rem;">
        Please select a project from the <a href="index.html#projects" style="color:#a5b4fc;">portfolio page</a>.
      </p>
    `;
    return;
  }

  try {
    const res = await fetch("projects.json");
    const data = await res.json();
    const project = data.projects.find((p) => p.id === projectId);

    if (!project) {
      container.innerHTML = `
        <h2>Project not found</h2>
        <p class="muted" style="margin-top:0.5rem;">
          We couldn't find a project with ID "${projectId}".
          Return to the <a href="index.html#projects" style="color:#a5b4fc;">portfolio page</a>.
        </p>
      `;
      return;
    }

    document.title = `${project.title} | Julio Reyes`;

    const tags = (project.contributions || [])
      .map((c) => `<span class="tag tag-${c}">${c}</span>`)
      .join("");

    const highlightsHtml =
      project.highlights && project.highlights.length
        ? `
          <div class="detail-highlights">
            <h3>Key Highlights</h3>
            <ul>
              ${project.highlights.map((h) => `<li>${h}</li>`).join("")}
            </ul>
          </div>
        `
        : "";

    let imageMedia = (project.media || []).filter((m) => m.type === "image");
    const videoMedia = (project.media || []).filter((m) => m.type === "youtube");
    const pdfMedia = (project.media || []).filter((m) => m.type === "pdf");

    // Automatically fall back to the card thumbnail as the single top image
    // when no separate images or videos are listed in media
    if (imageMedia.length === 0 && videoMedia.length === 0 && project.thumbnail) {
      imageMedia = [
        {
          type: "image",
          url: project.thumbnail,
          caption: project.title
        }
      ];
    }

    const imageCountClass =
      imageMedia.length === 1
        ? "media-count-1"
        : imageMedia.length === 2
        ? "media-count-2"
        : imageMedia.length === 3
        ? "media-count-3"
        : "media-count-many";

    const videoCountClass =
      videoMedia.length === 1 ? "video-count-1" : "video-count-2";

    const imagesHtml = imageMedia
      .map(
        (m) => `
          <figure class="detail-media-item">
            <a href="${m.url}" target="_blank" rel="noopener noreferrer" title="Click to view full size">
              <img class="modal-image" src="${m.url}" alt="${m.caption || project.title}" />
            </a>
            ${m.caption ? `<figcaption class="media-caption">${m.caption}</figcaption>` : ""}
          </figure>
        `
      )
      .join("");

    const videosHtml = videoMedia
      .map(
        (m) => `
          <figure class="detail-video-item">
            <iframe class="modal-video" src="${m.url}" allowfullscreen title="${m.caption || project.title}"></iframe>
            ${m.caption ? `<figcaption class="media-caption">${m.caption}</figcaption>` : ""}
          </figure>
        `
      )
      .join("");

    const pdfHtml = pdfMedia
      .map(
        (m) => `
          <div class="detail-section pdf-section">
            <div class="pdf-header">
              <h3>${m.caption || "Project Report (PDF)"}</h3>
              <a href="${m.url}" target="_blank" rel="noopener noreferrer" class="pdf-open-link">Open PDF in New Tab ↗</a>
            </div>
            <iframe class="pdf-viewer" src="${m.url}" title="${m.caption || project.title}"></iframe>
          </div>
        `
      )
      .join("");

    const sectionsHtml = (project.sections || [])
      .map(
        (s) => `
          <div class="detail-section">
            <h3>${s.heading}</h3>
            <p>${s.body}</p>
          </div>
        `
      )
      .join("");

    const toolsHtml =
      project.tools && project.tools.length
        ? `<div class="detail-section"><h3>Tools &amp; Technologies</h3><p class="muted">${project.tools.join(" · ")}</p></div>`
        : "";

    container.innerHTML = `
      <span class="course-badge">${project.course}${project.timeline ? ` · ${project.timeline}` : ""}</span>
      <h1 class="detail-title">${project.title}</h1>
      <div class="tags detail-tags">${tags}</div>

      ${highlightsHtml}

      ${imagesHtml ? `<div class="detail-media-grid ${imageCountClass}">${imagesHtml}</div>` : ""}

      ${videosHtml ? `<div class="detail-video-grid ${videoCountClass}">${videosHtml}</div>` : ""}

      <div class="detail-section">
        <h3>Overview</h3>
        <p>${project.details || project.summary}</p>
      </div>

      ${
        project.role
          ? `<div class="detail-section"><h3>Role &amp; Contributions</h3><p>${project.role}</p></div>`
          : ""
      }

      ${sectionsHtml}

      ${toolsHtml}

      ${
        project.outcomes
          ? `<div class="detail-section"><h3>Outcomes &amp; Results</h3><p>${project.outcomes}</p></div>`
          : ""
      }

      ${pdfHtml}
    `;
  } catch (err) {
    container.innerHTML = `<p class="muted">Error loading project details.</p>`;
  }
}

loadProject();
