# cse134_hw6

## Build and Preview 

- This portfolio uses Eleventy as its static site generator.

- Tested Node.js version: v24.15.0

    * Install dependencies: npm ci

    * Build the website: npm run build

    * Preview the website locally: npm start

- The generated website is stored in the _site/ directory.

## Rebuild Checks

#### Part 1
- The shared layout is located in src/_includes/base.njk. It contains the common page structure, header, navigation, footer, and shared stylesheet references.
- Deployed pages that use the shared layout:
  * Homepage
  * About Me
  * Projects
  * My Journey
  * In the Future
  * Contact Me

#### Part 2

- The collection source is located in src/_data/projects.json. Each project contains a title, slug, category, summary, description, and list of skills.
- The project collection initially contained two entries:
  * UCSD Parking Availability Analysis
  * Personal Portfolio Website
- I added Calories Control as the third entry by updating the structured JSON source without modifying the collection templates.

### 1. Visitor Task and Design Decisions
   
   - My portfolio is designed for recruiters, potential employers, and people who want to learn more about my background, skills, and projects. One important visitor task is exploring my technical projects and understanding my experience as a developer.
   
   - Starting from my deployed homepage, visitors can navigate to the Projects page and select my Personal Portfolio project. They can read the project overview, explore the technologies I used, and view recent development updates.
   
   - I placed my GitHub Web Component below the project overview and skills section because visitors should understand the project before exploring its development history. The component allows visitors to view recent commits, show only the latest update, refresh the activity, and access the GitHub repository.
   
   - The main source files are:
   
     * src/_includes/base.njk: Defines the shared page layout.
     * src/index.njk: Defines the homepage content.
     * src/_data/projects.json: Stores structured project information.
     * src/projects.njk: Generates the project collection index.
     * src/projects-detail.njk: Generates individual project detail pages.
     * src/js/github-project-card.js: Defines the interactive Web Component.
   
   - At build time, Eleventy combines the structured data, templates, and shared layout to generate static HTML pages in the _site directory. In the browser, the Web Component uses JavaScript and the GitHub API to retrieve recent commits and update the displayed activity without reloading the entire page.
    
   - This design separates the main portfolio content from dynamic functionality, allowing visitors to access important project information even when JavaScript is disabled or the API is unavailable.

### 2. Testing and Failure Recovery
   
   I tested my GitHub Web Component using Chrome DevTools on my Personal Portfolio project page.

   - When the GitHub API request succeeded, the component displayed recent commit messages, dates, and links to individual commits. I also tested the "Show only the latest update" checkbox, which allowed me to switch between one and three recent commits.
   - I simulated a network failure by selecting Offline in the Network tab of Chrome DevTools and clicking "Refresh Activity." Instead of breaking the page, the component displayed the message "Unable to load project activity. Please try again." The refresh button and repository link remained visible.
   - I restored the network connection by selecting "No throttling" and clicked "Refresh Activity" again. The request returned a 200 OK status, and the recent development updates appeared again without requiring a full page reload.
   - I disabled JavaScript through Chrome DevTools on my deployed website and reloaded the page. The project description, skills, styling, and footer remained visible. Instead of displaying the interactive component, the page showed a fallback message explaining that live project activity requires JavaScript, along with a direct link to the GitHub repository.
   - The API request, error handling, and refresh functionality are implemented in src/js/github-project-card.js. The fallback content is provided in src/projects-detail.njk.

    These tests demonstrate that the interactive functionality enhances the visitor experience without making the main portfolio content dependent on JavaScript or an external API.

### 3. Technical Explanation

    C. Progressive Enhancement
    
  - Progressive enhancement means starting with a basic, functional website using HTML and CSS, then adding JavaScript to improve the user experience. Graceful degradation means designing a website with advanced functionality while ensuring it remains usable when certain features fail or are unavailable.
  - My portfolio demonstrates progressive enhancement through Eleventy and my GitHub Web Component. Eleventy generates static HTML pages, allowing visitors to read project descriptions and navigate between pages without relying on JavaScript.
  - For example, on my Personal Portfolio project page, src/projects-detail.njk provides the main project content and fallback message, while src/js/github-project-card.js adds live development updates, filtering, and refresh functionality.
  - My website also demonstrates graceful degradation through API error handling. When the GitHub API request fails, the component displays an error message and allows visitors to retry instead of leaving them with a broken interface.
  - I verified these behaviors using Chrome DevTools by disabling JavaScript, simulating a network failure, and restoring the connection. The main project content remained accessible throughout these tests.
  
### 4. Respond to a Changed Requirement

    A. The API Is Frequently Unavailable.
    
  - If the GitHub API became frequently unavailable, I would improve my Web Component by caching the most recent successful response. Instead of showing only an error message when a request fails, visitors could still explore previously loaded development updates.
  - From a design perspective, I would display a "Last updated" timestamp and a message explaining when the component is showing cached data. This would help visitors distinguish between current and outdated information.
  - From a technical perspective, I would modify src/js/github-project-card.js to store the commit data and the time of the last successful request in localStorage. When a request fails, the component would check whether cached data exists. If it does, the component would display that data with a warning. If no cached data exists, it would display the existing error message. The "Refresh Activity" button would remain available in both cases.
  - The tradeoff is that cached information may become outdated, and managing cached data introduces additional complexity. However, displaying a timestamp and clearly labeling cached information would help prevent visitors from mistaking old information for current updates.
  - To verify this improvement, I would use Chrome DevTools to test the following scenarios:
    * A successful API request saves the latest commit data and timestamp.
    * A failed request with cached data displays previous updates and a warning.
    * A failed request without cached data displays the existing error message.
    * Restoring the network connection and clicking "Refresh Activity" retrieves new data and updates the cache.
    * Reloading the page preserves cached information.
  - This improvement would make my portfolio more reliable while maintaining transparency about the freshness of the displayed information.

### 5. Evaluate an AI Code Review

![Q5](q5.1.png)
![Q5](q5.2.png)
![Q5](q5.3.png)

- The AI recommended moving the GitHub response validation into a separate helper method called isValidCommitResponse(). In my src/js/github-project-card.js file, the fetchCommits() method currently handles API requests, data validation, data transformation, rendering, and error handling. Specifically, the validation block uses Array.isArray(data) and data.every() to check whether the response contains valid commit messages, dates, and SHA values. This supports the AI's reasoning that separating the validation logic could make the method easier to read and maintain.
- I would adopt the suggestion because it would make my code more organized and easier for another developer to modify in the future. However, I do not think this change is urgent because my current implementation already works, and the validation logic is relatively short. Adding another method also means developers would need to look in two places to understand the fetching process.
- Before making the change, I would establish a baseline by testing successful API requests, invalid responses, network failures, and the refresh button. After refactoring, I would repeat the same tests to make sure the component still displays commit information correctly, handles errors, and allows visitors to retry without reloading the page.

### Extra Credit

[Explorer Project](https://cse134-hw6.iguniesarang1704.workers.dev/project-explorer/)

- In src/js/project-explorer.js, I use form.addEventListener("submit", ...) to listen for the form submission. The handler reads the selected topic, displays a loading message, and temporarily disables the submit button.

- I use fetch() to send a request to the course endpoint:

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

- The request uses the POST method, specifies JSON as the content type, and converts the submitted input into a JSON string using JSON.stringify().

- After receiving the response, I check response.ok to determine whether the request succeeded. I then use response.json() to read the returned data.

- The returned topic is passed to showResults(validatedTopic), which loads the project data, filters the projects by category, and dynamically creates result cards using DOM methods. It hides the form view and displays the result view without reloading the page.

- If no projects match the selected category, the application displays a helpful message. If the request fails, the catch block displays an error message, and the finally block re-enables the submit button so visitors can retry.

- Without event.preventDefault(), the browser would perform its normal form submission behavior. Since my form does not specify a method, it would use GET by default and navigate to a URL containing the selected topic.

- This would reload the page and could interrupt the asynchronous POST request. Calling preventDefault() allows JavaScript to control the submission process and update the result view without a full page reload.
