/**
 * KJ Print Haus
 * Global JavaScript
 */

document.addEventListener("DOMContentLoaded", function () {

    initializeIcons();
    initializeSidebar();
    initializeDateTime();
    initializeFullscreen();

});


/**
 * Initialize Lucide SVG Icons
 */
function initializeIcons() {

    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

}


/**
 * Initialize Sidebar Navigation
 */
function initializeSidebar() {

    const sidebarToggle =
        document.getElementById("sidebarToggle");

    const storageKey = "kj-sidebar-collapsed";

    if (!sidebarToggle) {
        return;
    }

    /**
     * Update sidebar appearance
     */
    function setSidebarState(collapsed) {

        document.body.classList.toggle(
            "sidebar-collapsed",
            collapsed
        );

        sidebarToggle.setAttribute(
            "aria-expanded",
            String(!collapsed)
        );

        sidebarToggle.setAttribute(
            "aria-label",
            collapsed ? "Expand sidebar" : "Collapse sidebar"
        );

        sidebarToggle.title =
            collapsed ? "Expand sidebar" : "Collapse sidebar";

    }


    /**
     * Restore saved sidebar preference
     */
    try {

        const savedState =
            localStorage.getItem(storageKey);

        setSidebarState(savedState === "true");

    } catch (error) {

        setSidebarState(false);

    }


    /**
     * Toggle sidebar
     */
    sidebarToggle.addEventListener("click", function () {

        const collapsed =
            !document.body.classList.contains(
                "sidebar-collapsed"
            );

        setSidebarState(collapsed);

        try {

            localStorage.setItem(
                storageKey,
                String(collapsed)
            );

        } catch (error) {

            console.warn(
                "Unable to save sidebar preference."
            );

        }

    });

}


/**
 * Initialize Philippine Date and Time
 */
function initializeDateTime() {

    const dateElement =
        document.getElementById("currentDate");

    const timeElement =
        document.getElementById("currentTime");

    if (!dateElement || !timeElement) {
        return;
    }

    const dateFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila",
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });

    const timeFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });

    function updateDateTime() {

        const now = new Date();

        dateElement.textContent =
            dateFormatter.format(now);

        timeElement.textContent =
            timeFormatter.format(now) + " PHT";

    }

    updateDateTime();

    setInterval(updateDateTime, 1000);

}


/**
 * Initialize Fullscreen Functionality
 */
function initializeFullscreen() {

    const fullscreenToggle =
        document.getElementById("fullscreenToggle");

    if (!fullscreenToggle) {
        return;
    }

    if (!document.fullscreenEnabled) {
        fullscreenToggle.style.display = "none";
        return;
    }

    function updateFullscreenIcon() {

        const isFullscreen =
            Boolean(document.fullscreenElement);

        const icon = isFullscreen
            ? "minimize"
            : "maximize";

        const label = isFullscreen
            ? "Exit fullscreen"
            : "Enter fullscreen";

        fullscreenToggle.innerHTML =
            `<i data-lucide="${icon}"></i>`;

        fullscreenToggle.title = label;

        fullscreenToggle.setAttribute(
            "aria-label",
            label
        );

        initializeIcons();

    }

    fullscreenToggle.addEventListener(
        "click",
        async function () {

            try {

                if (!document.fullscreenElement) {

                    await document.documentElement
                        .requestFullscreen();

                } else {

                    await document.exitFullscreen();

                }

            } catch (error) {

                console.error(
                    "Fullscreen error:",
                    error
                );

            }

        }
    );

    document.addEventListener(
        "fullscreenchange",
        updateFullscreenIcon
    );

    updateFullscreenIcon();

}