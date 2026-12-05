## Build and Preview Instructions

Node.js version tested: v24.15.0

Install dependencies:

```bash
npm ci
```

Build the website:

```bash
npm run build
```

Preview the website locally:

```bash
npm run start
```

Eleventy generates the static website in the `_site` directory.

## Rebuild Checks

### Part 1 — Shared Layout

My website uses `src/_includes/base.njk` as the shared layout, along with `nav.njk` and `footer.njk` for the shared navigation and footer.

To verify that the shared layout works, modify the footer in `src/_includes/footer.njk` and rebuild the website. The change should appear across all pages that use the shared layout.

Affected pages:

- [Home](https://animated-babka-c73d5b.netlify.app/)
- [Projects](https://animated-babka-c73d5b.netlify.app/projects/)
- [About](https://animated-babka-c73d5b.netlify.app/about/)
- [Current Project](https://animated-babka-c73d5b.netlify.app/current/)

### Part 2 — Generated Collection

My project collection data is stored in `src/_data/projects.json`.

The project index is generated using `src/projects.html`, while individual project detail pages are generated using `src/project-detail.njk`.

To verify that the collection works, I added my Software Router Implementation project to `projects.json` and rebuilt the website. Eleventy automatically generated a new project detail page and updated the project index without requiring changes to the templates.

Affected pages:

- [Project Index](https://animated-babka-c73d5b.netlify.app/projects/)
- [Software Router Implementation](http://localhost:8080/projects/software-router/)

## Portfolio Walkthrough

### 1. Visitor Task and Design Decisions

This site is for your recuritors, hiring managers, engineers, and other curious students interested in who I am and my experience in tech. One task a vistor may do is read through my introductory and explore my technical projects to learn more about my experience and programming skills.

Starting from my homepage, the user is able to click and navigate through these links ["Home", "Projects", "Current Project", "About"]. To explore my projects, the visitor can click Projects and then click View Project Details on a project they are interested in. They also have control over switching from light to dark mode and vice versa. 

The web componenet I created fetches live data from my public projects github repo. I placed it in the project-details page where the visitor can inspect my projects in more detail. The Github componenet shows when I last contributed, what programming language I worked in, and other metadata they may find useful. Vistors can also switch between compact and detailed views, refresh the repo data, or visit the Github repo directly.

The files that define the layout, content, and component are:

- src/_includes/base.njk — The base template that loads the navigation bar, page content, footer, styles, and scripts.
- src/_includes/nav.njk — Holds the layout for the navigation bar.
- src/_includes/footer.njk — Holds the layout for the footer.
- src/projects.html — Generates the project index.
- src/project-detail.njk — Holds the shared template for the project detail pages.
- src/_data/projects.json — Stores the project content and GitHub repository URLs.
- src/github-project.js — Defines the Web Component and handles API requests, error handling, and display preferences.
- src/index.css — Defines the styling and theme of the website and component.

At build time, Eleventy reads the project data and uses the shared templates to generate static HTML pages. It also copies the CSS and JavaScript files into the genereated

When a visitor opens a project detail page, the browser executes the Web Component's JavaScript, which sends an API request to Github and displays the returned repoistory metadata without reloading the page. The browser uses localstorage to save and restore the visitor's display preference.

### 2. Testing and Failure Recovery

My Github web componenet will display "Unable to load repository. Please try again." if the API request fails. A retry button will appear. This fallback appears when the user has no wifi or api is blocked. This part of the code is found in github-project.js, in the catch block where it sets the error text and the retry button will run fetchRepository() again. If their network connection is stable, the retry button should fetch the api data and load the web component.

To simulate a failed API request, I blocked the GitHub API URL using Chrome DevTools. The console displayed "TypeError: Failed to fetch," and the component displayed the error message and Retry button. Clicking Retry while the API URL was still blocked resulted in another failed request. After unblocking the URL and clicking Retry again, the component successfully displayed the repository data without reloading the page.

If the web component runs successfully, it will display a message "Repository information loaded successfully." We will find this code in the fetchRepository() try block where it does; status.textContent = "Repository information loaded successfully." (src/github-project.js);

With JavaScript disabled, visitors can still navigate between pages, read project descriptions and goals, and access the GitHub repositories through ordinary links. In src/project-detail.njk, I use a <noscript> element to inform visitors that JavaScript is required to display live repository information. The GitHub repository link remains available as an alternative.

For localstoreage, theme.js - saves the user's theme preference
github-project.js - saves the compact view of the web component
The user's saved preferences should all be there after refreshing the page.

### 3. Technical Explanation

B. Fetch and Error Handling

Why didn't fetch() go to 'catch' on 404?

The lines of code that handle a HTTP error is:

```
const response = await fetch(apiURL);

if (!response.ok) {
  throw new Error(`GitHub returned HTTP ${response.status}`);
}
```

This is found in github-project.js.
A 404 error means our browser reached a website's server, but the server couldn't find the specific page or file we asked for. It points to a missing or mismatched web address rather than a server crash.

JavaScript leaves it up to the developer to decide how to handle HTTP status codes. Even though the HTTP is 404 error, the promise object is still fulfilled. Fetch() considers successfully receiving an HTTP response a fulfilled promise, regardless of the HTTP status code.

A network failure is an example where a promise is rejfected, thus the program automatically enters catch. Which is why we as developers manually throw an error. Without throwing an error, we would not jump to the catch block.

### 4. Respond to a Changed Requirement

What would you add/change to your solution if you had more time?

The API is Frequently Unavailable. How would I keep the page useful and make clear whether any displayed data is current? How would your component decide what to show when a request fails?

One approach is to cache the last successful API response using localStorage.

However, catching introduces a new problem: the data could be outdataed. An example would be if Github is unavailable today, but the visitor successfully loaded the project yesterday. I would display the cached data alongside a message indicating when the message was last successfully retrieved. This keeps the web componenet useful without misleading the visitor into thinking the information is up-to-date.

Another limitation is that first-time visitors won't have any cached data. In this case, I would display the error message and retry button.

To implement this feature, I would have to modify the github-project.js, fetchRepository() function.

Inside the try block, after successfully retrieving and validating the GitHub data, I would store the JSON response and a timestamp in localStorage. Each repository would have its own unique storage key. Every time we successfully fetch new data, the corresponding cached data and timestamp would be updated.

Inside the catch block, I would check whether localStorage contains cached data for that repository. If it does, I would display the cached data with a warning that the information may be outdated. Otherwise, I would display the existing error message.

For maintainability, I would move the code responsible for displaying repository metadata into a separate function so that both live and cached data can use the same function without duplicating code.

For testing, I would first successfully load the Web Component and check DevTools to verify that the data and timestamp are stored in localStorage. I would then block the GitHub API URL and verify that the cached data is displayed with the appropriate warning. I would also clear localStorage and repeat the test to simulate a first-time visitor. Finally, I would unblock the API URL and click Retry to verify that the component retrieves fresh data and updates the cache.

### 5. Evaluate an AI Code Review

I sent Claude Code my fetchRepository function.
![AI Code Review](./images/ai_response1.png)
![AI Code Review](./images/ai_response2.png)

Claude pointed out that my try/catch/finally structure is good coding practice. One improvement it suggestd was to separate the fetching/parsing from rendering.

Right now, fetchRepository() does URL parsing, the network call, response validation, and around eight DOM writes. Claude suggested that separating these different tasks into helper functions.

An example that supports Claude's recommendation is found in src/github-project.js, where I fetch the API data using await fetch(apiURL) and then update the DOM using multiple this.querySelector() calls within the same function. These are two different responsibilities being handled by one function.

The benefit of this is that if someone wants to make a change like switching the data source, they only need to edit one place for data without going through the DOM code. The data function can also become testable without a browser or custom element.

The tradeoff is that it introduces more restructuring and organization for a function that is less than 100 lines. Developers would have to navigate between multiple helper functions instead of reading everything in one place. However, we do gain better separation of concerns, reusability, and testability.

I would adopt Claude's recommendation because it would make future changes easier to implement. For example, if I were to implement the caching feature proposed in Question 4, I could reuse the same rendering function to display both live and cached data without duplicating the DOM manipulation code.

To verify that the behavior still works, I would repeat my tests from Question 2 before and after restructuring the code. I would verify that successful API requests display all repository metadata, failed requests display the appropriate error message, and the Retry button allows visitors to recover from a failed request. I would also verify that the compact and detailed views still work correctly.