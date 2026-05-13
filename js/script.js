// Variables
const overView = document.querySelector(".overview");
const repoList = document.querySelector(".repo-list");
const reposSection = document.querySelector(".repos");
const repoData = document.querySelector(".repo-data");
const viewRepoButton = document.querySelector(".view-repos");
const filterInputs = document.querySelector(".filter-repos");

const username = "robtab95";

// Fetch user profile info
const getRepos = async function () {
    try {
        const userRequest = await fetch(`https://api.github.com/users/${username}`);
        const jsonData = await userRequest.json();

        if (jsonData.message) {
            overView.innerHTML = `<p style="color:red;">Error loading user: ${jsonData.message}</p>`;
            return;
        }

        userInfo(jsonData);
    } catch (err) {
        overView.innerHTML = `<p style="color:red;">Failed to fetch user data.</p>`;
        console.error(err);
    }
};
getRepos();

// Append user profile data to the DOM
const userInfo = function (jsonData) {
    const div = document.createElement("div");
    div.classList.add("user-info");
    div.innerHTML =
        `<figure>
            <img alt="user avatar" src="${jsonData.avatar_url}" />
        </figure>
        <div>
            <p><strong>Name:</strong> ${jsonData.name || "N/A"}</p>
            <p><strong>Bio:</strong> ${jsonData.bio || "No bio available"}</p>
            <p><strong>Location:</strong> ${jsonData.location || "Not specified"}</p>
            <p><strong>Number of public repos:</strong> ${jsonData.public_repos}</p>
        </div>`;
    overView.append(div);
};

// Fetch the list of repos
const fetchRepos = async function () {
    try {
        const userRequest = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=100`);
        const repos = await userRequest.json();

        if (!Array.isArray(repos)) {
            repoList.innerHTML = `<p style="color:red;">Could not load repos: ${repos.message}</p>`;
            return;
        }

        dispRepoInfo(repos);
        filterInputs.classList.remove("hide");
    } catch (err) {
        repoList.innerHTML = `<p style="color:red;">Failed to fetch repos.</p>`;
        console.error(err);
    }
};
fetchRepos();

// Display repo list items
const dispRepoInfo = function (repos) {
    repoList.classList.remove("hide");
    for (let repo of repos) {
        const repoItem = document.createElement("li");
        repoItem.classList.add("repo");
        repoItem.innerHTML = `<h3>${repo.name}</h3>`;
        repoList.append(repoItem);
    }
};

// Click event on repo list
repoList.addEventListener("click", function (e) {
    e.preventDefault();
    if (e.target.matches("h3")) {
        const repoName = e.target.innerText;
        getSpecificRepo(repoName);
    }
});

// Fetch a specific repo's details
const getSpecificRepo = async function (repoName) {
    try {
        const repoRequest = await fetch(`https://api.github.com/repos/${username}/${repoName}`);
        const repoInfo = await repoRequest.json();

        const fetchLanguages = await fetch(repoInfo.languages_url);
        const languageData = await fetchLanguages.json();

        const repoLanguages = [];
        for (let lang in languageData) {
            repoLanguages.push(lang);
        }

        dispSpecificRepoInfo(repoInfo, repoLanguages);
    } catch (err) {
        repoData.innerHTML = `<p style="color:red;">Failed to load repo details.</p>`;
        console.error(err);
    }
};

// Display individual repo details
const dispSpecificRepoInfo = function (repoInfo, languages) {
    repoData.innerHTML =
        `<h3>Name: ${repoInfo.name}</h3>
        <p>Description: ${repoInfo.description || "No description provided"}</p>
        <p>Default Branch: ${repoInfo.default_branch || "N/A"}</p>
        <p>Languages: ${languages.length ? languages.join(", ") : "Not specified"}</p>
        <a class="visit" href="${repoInfo.html_url}" target="_blank" rel="noreferrer noopener">View Repo on GitHub!</a>`;

    repoList.classList.add("hide");
    repoData.classList.remove("hide");
    filterInputs.classList.add("hide");
    viewRepoButton.classList.remove("hide");
};

// Back button
viewRepoButton.addEventListener("click", function () {
    repoList.classList.remove("hide");
    repoData.classList.add("hide");
    filterInputs.classList.remove("hide");
    viewRepoButton.classList.add("hide");
});

// Search/filter repos
filterInputs.addEventListener("input", function (e) {
    const inputSearch = e.target.value.toLowerCase();
    const repos = document.querySelectorAll(".repo");
    for (let repo of repos) {
        const repoText = repo.innerText.toLowerCase();
        if (!repoText.includes(inputSearch)) {
            repo.classList.add("hide");
        } else {
            repo.classList.remove("hide");
        }
    }
});