/**
 * KJ Print Haus
 * Global JavaScript
 */

document.addEventListener("DOMContentLoaded", function () {

    initializeIcons();

});

/**
 * Initialize Lucide SVG Icons
 */
function initializeIcons() {

    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

}