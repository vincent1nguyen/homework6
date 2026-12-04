
class GithubProject extends HTMLElement {

  static get observedAttributes() {
    return ["compact"];
  }

  connectedCallback() {
    this.innerHTML = `
      <div class="github-card">

        <p class="github-status" role="status"></p>

        <div class="github-data" hidden>

          <h3 class="github-name"></h3>
          <p class="github-description"></p>

          <div class="github-stats">

            <div>
              <strong>Language</strong>
              <p class="github-language"></p>
            </div>

            <div>
              <strong>Last Pushed</strong>
              <p class="github-updated"></p>
            </div>

            <div class="github-extra">
              <strong>Stars</strong>
              <p class="github-stars"></p>
            </div>

            <div class="github-extra">
              <strong>Forks</strong>
              <p class="github-forks"></p>
            </div>

            <div class="github-extra">
              <strong>Open Issues</strong>
              <p class="github-issues"></p>
            </div>

            <div class="github-extra">
              <strong>Visibility</strong>
              <p class="github-visibility"></p>
            </div>

          </div>
        </div>

        <button class="github-refresh" type="button">
          Refresh Repository Data
        </button>

      </div>
    `;

    this.refreshButton = this.querySelector(".github-refresh");

    this.refreshButton.addEventListener("click", () => {
      this.fetchRepository();
    });

    this.updateView();
    this.fetchRepository();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "compact") {
      this.updateView();
    }
  }

  updateView() {
    const compact = this.hasAttribute("compact");

    this.querySelectorAll(".github-extra").forEach(element => {
      element.hidden = compact;
    });

    const description = this.querySelector(".github-description");

    if (description) {
      description.hidden = compact;
    }
  }

  async fetchRepository() {
    const status = this.querySelector(".github-status");
    const dataContainer = this.querySelector(".github-data");

    status.textContent = "Loading repository information...";
    this.refreshButton.disabled = true;
    dataContainer.hidden = true;

    try {
      const repository = this.getAttribute("repository");
      const url = new URL(repository);

      const parts = url.pathname.split("/").filter(Boolean);

      if (url.hostname !== "github.com" || parts.length !== 2) {
        throw new Error("Invalid GitHub repository URL.");
      }

      const owner = parts[0];
      const repo = parts[1].replace(/\.git$/, "");

      const apiURL =
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

      const response = await fetch(apiURL);

      if (!response.ok) {
        throw new Error(`GitHub returned HTTP ${response.status}`);
      }

      const data = await response.json();

      if (!data || typeof data.name !== "string") {
        throw new Error("Invalid repository response.");
      }

      this.querySelector(".github-name").textContent =
        data.name;

      this.querySelector(".github-description").textContent =
        data.description || "No repository description available.";

      this.querySelector(".github-language").textContent =
        data.language || "Not specified";

      this.querySelector(".github-updated").textContent =
        data.pushed_at
          ? new Date(data.pushed_at).toLocaleDateString()
          : "Not available";

      this.querySelector(".github-stars").textContent =
        data.stargazers_count ?? "Not available";

      this.querySelector(".github-forks").textContent =
        data.forks_count ?? "Not available";

      this.querySelector(".github-issues").textContent =
        data.open_issues_count ?? "Not available";

      this.querySelector(".github-visibility").textContent =
        data.visibility || "Not available";

      dataContainer.hidden = false;

      status.textContent =
        "Repository information loaded successfully.";

      this.refreshButton.textContent =
        "Refresh Repository Data";

    } catch (error) {
      status.textContent =
        "Unable to load repository information. Please try again.";

      this.refreshButton.textContent = "Retry";

      console.error(error);

    } finally {
      this.refreshButton.disabled = false;
    }
  }
}

customElements.define("github-project", GithubProject);


/* Surrounding page control and saved preference */

const githubProject = document.querySelector("github-project");
const viewToggle = document.querySelector("#github-view-toggle");

if (githubProject && viewToggle) {

  const storageKey = "github-project-view";

  let compact = false;

  try {
    compact = localStorage.getItem(storageKey) === "compact";
  } catch (error) {
    console.warn("Unable to restore display preference.");
  }

  function updatePreference() {
    githubProject.toggleAttribute("compact", compact);

    viewToggle.textContent = compact
      ? "Switch to Detailed View"
      : "Switch to Compact View";
  }

  updatePreference();

  viewToggle.hidden = false;

  viewToggle.addEventListener("click", () => {
    compact = !compact;

    updatePreference();

    try {
      localStorage.setItem(
        storageKey,
        compact ? "compact" : "detailed"
      );
    } catch (error) {
      console.warn("Unable to save display preference.");
    }
  });
}
