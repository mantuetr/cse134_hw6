const form = document.querySelector("#explorer-form");
const topicSelect = document.querySelector("#topic");
const exploreButton = document.querySelector("#explore-button");

const filterView = document.querySelector("#filter-view");
const resultView = document.querySelector("#result-view");

const statusMessage = document.querySelector("#explorer-status");
const resultSummary = document.querySelector("#result-summary");
const projectResults = document.querySelector("#project-results");
const backButton = document.querySelector("#back-button");

const categories = {
    all: "All Projects",
    web: "Web Development",
    data: "Data Science",
    app: "Application Development",
    mobile: "Mobile Development"
};


async function showResults(topic) {
    const response = await fetch("/projects-data.json");

    if (!response.ok) {
        throw new Error("Unable to load project data");
    }

    const projects = await response.json();

    const matches = projects.filter(project =>
        topic === "all" ||
        project.category === categories[topic]
    );

    projectResults.replaceChildren();

    resultSummary.textContent =
        `${matches.length} matching project(s) — ${categories[topic]}`;

    if (matches.length === 0) {
        const message = document.createElement("p");

        message.textContent =
            "No projects match this topic. Please try another topic.";

        projectResults.appendChild(message);
    }

    matches.forEach(project => {
        const card = document.createElement("article");
        card.className = "explorer-project-card";

        const title = document.createElement("h4");
        title.textContent = project.title;

        const summary = document.createElement("p");
        summary.textContent = project.summary;

        const link = document.createElement("a");
        link.href = `/projects/${project.slug}/`;
        link.textContent = "View Project";

        card.append(title, summary, link);
        projectResults.appendChild(card);
    });

    filterView.hidden = true;
    resultView.hidden = false;
    statusMessage.textContent = "";
}


form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const topic = topicSelect.value;

    statusMessage.textContent = "Loading projects...";
    exploreButton.disabled = true;

    try {
        const response = await fetch(
            "https://api.oq-134b.site/validate-inputs",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    inputs: {
                        topic: topic
                    }
                })
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        const validatedTopic = data.inputs?.topic;

        if (!Object.hasOwn(categories, validatedTopic)) {
            throw new Error("Invalid topic returned by API");
        }

        await showResults(validatedTopic);

        history.replaceState(
            { topic: validatedTopic },
            "",
            "/project-explorer/"
        );

        history.pushState(
            { topic: validatedTopic },
            "",
            `/project-explorer/?topic=${encodeURIComponent(validatedTopic)}`
        );

    } catch (error) {
        statusMessage.textContent =
            "Unable to load projects. Please try again.";

        console.error(error);

    } finally {
        exploreButton.disabled = false;
    }
});

backButton.addEventListener("click", () => {
    history.pushState(
        { topic: topicSelect.value },
        "",
        "/project-explorer/"
    );

    restoreView();
    topicSelect.focus();
});


async function restoreView() {
    const params = new URLSearchParams(window.location.search);
    const topic = params.get("topic");

    if (topic && Object.hasOwn(categories, topic)) {
        topicSelect.value = topic;

        filterView.hidden = true;
        resultView.hidden = true;
        statusMessage.textContent = "Loading projects...";

        try {
            await showResults(topic);
        } catch (error) {
            filterView.hidden = false;
            resultView.hidden = true;

            statusMessage.textContent =
                "Unable to load projects. Please try again.";

            console.error(error);
        }
    } else {
        resultView.hidden = true;
        filterView.hidden = false;

        const previousTopic = history.state?.topic;

        if (Object.hasOwn(categories, previousTopic)) {
            topicSelect.value = previousTopic;
        }

        statusMessage.textContent = "";
    }
}

window.addEventListener("popstate", restoreView);

restoreView();
