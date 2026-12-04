class GitHubProjectCard extends HTMLElement {
    static get observedAttributes() {
        return ["compact"];
    }

    constructor() {
        super();

        this.attachShadow({ mode: "open" });

        this.commits = [];

        this.shadowRoot.innerHTML = `

        <style>
            :host {
                display: block;
                color: var(--text-color);
                font-family: var(--font-main);
            }

            .github-card {
                padding: 1.5rem;
                background: var(--page-bg);
                border: 1px solid var(--border-color);
                border-radius: 16px;
            }

            h3 {
                font-family: var(--font-heading);
                font-size: 1.3rem;
                color: var(--heading-color);
                margin: 0 0 0.75rem;
            }

            .status {
                font-size: 0.85rem;
                margin-bottom: 1.5rem;
                line-height: 1.6;
            }

            .commit-list {
                display: grid;
                gap: 1rem;
                list-style: none;
                padding: 0;
                margin: 0 0 1.5rem;
            }

            .commit-list li {
                padding: 1rem 1.25rem;
                background: var(--surface-bg);
                border: 1px solid var(--border-color);
                border-radius: 12px;
            }

            .commit-list p {
                font-size: 1rem;
                font-weight: 500;
                line-height: 1.6;
                margin: 0 0 0.75rem;
                overflow-wrap: anywhere;
                white-space: pre-wrap;
            }

            time {
                display: inline-block;
                font-size: 0.8rem;
                margin-right: 1rem;
            }

            a {
                color: var(--link-color);
                font-size: 0.85rem;
                text-underline-offset: 3px;
            }

            .actions {
                display: flex;
                align-items: center;
                flex-wrap: wrap;
                gap: 1rem;
            }

            .refresh {
                padding: 0.7rem 1.2rem;
                background: var(--heading-color);
                color: var(--page-bg);
                border: 1px solid var(--heading-color);
                border-radius: 30px;
                font: inherit;
                font-size: 0.85rem;
                cursor: pointer;
            }

            .refresh:hover:not(:disabled) {
                background: var(--lavender);
                color: var(--text-color);
            }

            .refresh:disabled {
                opacity: 0.6;
                cursor: wait;
            }

            button:focus-visible,
            a:focus-visible {
                outline: 3px solid var(--focus-color);
                outline-offset: 4px;
            }

            @media (max-width: 600px) {
                .github-card {
                    padding: 1rem;
                }
            }
        </style>
            <section class="github-card">
                <h3>Recent Development Updates</h3>

                <p class="status" role="status"
                   aria-live="polite">
                    Loading project activity...
                </p>

                <ul class="commit-list"></ul>

                <div class="actions">
                    <button type="button" class="refresh">
                        Refresh Activity
                    </button>

                    <a href="https://github.com/mantuetr/cse134_hw6">
                        View Repository &rarr;
                    </a>
                </div>
            </section>
        `;

        this.status = this.shadowRoot.querySelector(".status");
        this.commitList = this.shadowRoot.querySelector(".commit-list");
        this.refreshButton = this.shadowRoot.querySelector(".refresh");
    }

    connectedCallback() {
        this.refreshButton.onclick = () => this.fetchCommits();
        this.fetchCommits();
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === "compact" && oldValue !== newValue) {
            this.renderCommits();
        }
    }

    async fetchCommits() {
        this.status.textContent = "Loading project activity...";
        this.refreshButton.disabled = true;
    
        try {
            const response = await fetch(
                "https://api.github.com/repos/mantuetr/cse134_hw6/commits?per_page=3"
            );
    
            if (!response.ok) {
                throw new Error(`HTTP error: ${response.status}`);
            }
    
            const data = await response.json();
    
            if (
                !Array.isArray(data) ||
                data.length === 0 ||
                !data.every(item =>
                    typeof item?.commit?.message === "string" &&
                    typeof item?.commit?.author?.date === "string" &&
                    typeof item?.sha === "string"
                )
            ) {
                throw new Error("Invalid GitHub response");
            }
    
            this.commits = data.map(item => ({
                message: item.commit.message,
                date: item.commit.author.date,
                sha: item.sha
            }));
    
            this.renderCommits();
    
            this.status.textContent =
                "Latest project activity loaded successfully.";
    
        } catch (error) {
            this.commits = [];
            this.renderCommits();
    
            this.status.textContent =
                "Unable to load project activity. Please try again.";
    
            console.error("GitHub API request failed:", error);
    
        } finally {
            this.refreshButton.disabled = false;
        }
    }

    renderCommits() {
        const visibleCommits = this.hasAttribute("compact")
            ? this.commits.slice(0, 1)
            : this.commits;
    
        this.commitList.replaceChildren();
    
        for (const commit of visibleCommits) {
            const item = document.createElement("li");
    
            const message = document.createElement("p");
            message.textContent = commit.message;
    
            const date = document.createElement("time");
            date.dateTime = commit.date;
            date.textContent = new Date(commit.date)
                .toLocaleDateString();
    
            const link = document.createElement("a");
            link.href =
                "https://github.com/mantuetr/cse134_hw6/commit/" +
                encodeURIComponent(commit.sha);
            link.textContent = "View commit →";
    
            item.append(message, date, link);
            this.commitList.appendChild(item);
        }
    }
}

customElements.define("github-project-card", GitHubProjectCard);

/* Surrounding page preference control */

const projectCard = document.querySelector("github-project-card");
const compactControl = document.querySelector("#compact-activity");
const preferenceContainer = document.querySelector(".activity-preference");

const preferenceKey = "github-activity-compact";

if (projectCard && compactControl && preferenceContainer) {
    let savedPreference = false;

    try {
        savedPreference =
            localStorage.getItem(preferenceKey) === "true";
    } catch (error) {
        console.warn("Unable to restore preference:", error);
    }

    compactControl.checked = savedPreference;
    projectCard.toggleAttribute("compact", savedPreference);

    preferenceContainer.hidden = false;

    compactControl.addEventListener("change", () => {
        const isCompact = compactControl.checked;

        projectCard.toggleAttribute("compact", isCompact);

        try {
            localStorage.setItem(preferenceKey, String(isCompact));
        } catch (error) {
            console.warn("Unable to save preference:", error);
        }
    });
}