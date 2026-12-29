/**
 * KJ Print Haus
 * Global JavaScript
 */

document.addEventListener("DOMContentLoaded", function () {

    initializeIcons();
    initializeSidebar();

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