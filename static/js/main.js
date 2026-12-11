// theme switch

const themeToggle = document.getElementById("theme-toggle");

function updateTheme(theme){
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("imgutil-theme", theme);

    if (themeToggle){
        themeToggle.textContent = 
            theme === "dark" ? "Light mode" : "Dark mode";
    }
}

const currentTheme = document.documentElement.dataset.theme || "dark";

updateTheme(currentTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.dataset.theme;

        const newTheme = currentTheme === "dark" ? "light": "dark";

        updateTheme(newTheme);
    });
}