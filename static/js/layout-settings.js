/**
 * KJ Print Haus
 * Layout Settings
 */

document.addEventListener("DOMContentLoaded", function () {

    initializePaperSettings();

});


/**
 * Paper Size Presets
 * All dimensions are stored in millimeters.
 */
const PAPER_SIZES = {

    "3r": {
        name: "3R",
        width: 88.9,
        height: 127
    },

    "4r": {
        name: "4R",
        width: 101.6,
        height: 152.4
    },

    "5r": {
        name: "5R",
        width: 127,
        height: 177.8
    },

    "6r": {
        name: "6R",
        width: 152.4,
        height: 203.2
    },

    "8r": {
        name: "8R",
        width: 203.2,
        height: 254
    },

    "a6": {
        name: "A6",
        width: 105,
        height: 148
    },

    "a5": {
        name: "A5",
        width: 148,
        height: 210
    },

    "a4": {
        name: "A4",
        width: 210,
        height: 297
    },

    "letter": {
        name: "Short",
        width: 215.9,
        height: 279.4
    },

    "long": {
        name: "Long",
        width: 215.9,
        height: 330.2
    },

    "legal": {
        name: "Legal",
        width: 215.9,
        height: 355.6
    }

};


/**
 * Store Original Paper Dimensions
 */
const paperSettingsState = {

    selectedSize: "4r",

    basePaper: {
        ...PAPER_SIZES["4r"]
    },

    measurementUnit: "mm"

};

/**
 * Initialize Paper Settings
 */
function initializePaperSettings() {

    const paperSize =
        document.getElementById("paperSize");

    const customPaperFields =
        document.getElementById("customPaperFields");

    const orientationButtons =
        document.querySelectorAll(".orientation-btn");

    const applyCustomPaperBtn =
        document.getElementById("applyCustomPaperBtn");

    const customPaperUnit =
        document.getElementById("customPaperUnit");


    /**
     * Change Paper Size
     */
    paperSize.addEventListener("change", function () {

        const selectedSize = this.value;

        hidePaperSizeError();

        if (selectedSize === "custom") {

            customPaperFields.hidden = false;

            populateCustomPaperFields();

            return;

        }

        customPaperFields.hidden = true;

        selectPaperSize(selectedSize);

    });


    /**
     * Change Paper Orientation
     */
    orientationButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const orientation =
                this.dataset.orientation;

            changePaperOrientation(orientation);

        });

    });


    /**
     * Apply Custom Paper Dimensions
     */
    applyCustomPaperBtn.addEventListener(
        "click",
        function () {

            applyCustomPaperSize();

        }
    );


    /**
     * Change Measurement Unit
     */
    customPaperUnit.addEventListener(
        "change",
        function () {

            changePaperMeasurementUnit(this.value);

        }
    );


    /**
     * Load Default Paper
     */
    paperSize.value = "4r";

    customPaperUnit.value = "mm";

    selectPaperSize("4r");

}

/**
 * Select Standard Paper Size
 */
function selectPaperSize(sizeKey) {

    const paper = PAPER_SIZES[sizeKey];

    if (!paper) {

        showPaperSizeError(
            "Invalid paper size selected."
        );

        return;

    }

    paperSettingsState.selectedSize = sizeKey;

    paperSettingsState.basePaper = {
        ...paper
    };

    applyPaperConfiguration();

}

/**
 * Change Paper Orientation
 */
function changePaperOrientation(orientation) {

    if (!["portrait", "landscape"].includes(orientation)) {
        return;
    }

    printState.orientation = orientation;

    applyPaperConfiguration();

}


/**
 * Apply Selected Paper Configuration
 */
function applyPaperConfiguration() {

    const paper = paperSettingsState.basePaper;

    const isLandscape =
        printState.orientation === "landscape";

    const shortSide = Math.min(
        paper.width,
        paper.height
    );

    const longSide = Math.max(
        paper.width,
        paper.height
    );


    printState.paper = {

        name: paper.name,

        width: isLandscape
            ? longSide
            : shortSide,

        height: isLandscape
            ? shortSide
            : longSide

    };


    updateOrientationButtons();

    updatePaperDimensions();

    updatePaperPreviewSize();

    requestPrintPreviewUpdate();

}

/**
 * Highlight Active Orientation
 */
function updateOrientationButtons() {

    const buttons =
        document.querySelectorAll(".orientation-btn");

    buttons.forEach(function (button) {

        const active =
            button.dataset.orientation ===
            printState.orientation;

        button.classList.toggle(
            "active",
            active
        );

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });

}

/**
 * Format Physical Dimensions
 */
function formatDimension(value) {

    return Number(value.toFixed(2));

}


/**
 * Update Paper Measurement Information
 */
function updatePaperDimensions() {

    const dimensionInfo =
        document.getElementById("paperDimensionInfo");

    const width =
        formatDimension(printState.paper.width);

    const height =
        formatDimension(printState.paper.height);

    const pixelWidth =
        mmToPixels(printState.paper.width);

    const pixelHeight =
        mmToPixels(printState.paper.height);

    dimensionInfo.textContent =
        `${width} × ${height} mm`;

    dimensionInfo.title =
        `${pixelWidth} × ${pixelHeight} pixels`;

}

/**
 * Resize Visual Paper Preview
 */
function updatePaperPreviewSize() {

    const previewPaper =
        document.getElementById("previewPaper");

    const width = printState.paper.width;

    const height = printState.paper.height;

    const ratio = width / height;

    const maxPreviewHeight = 510;

    const maxPreviewWidth = 650;

    const displayWidth = Math.min(
        maxPreviewWidth,
        maxPreviewHeight * ratio
    );

    previewPaper.style.width = "100%";

    previewPaper.style.maxWidth =
        `${displayWidth}px`;

    previewPaper.style.aspectRatio =
        `${width} / ${height}`;

}

/**
 * Populate Custom Paper Fields
 */
function populateCustomPaperFields() {

    const widthInput =
        document.getElementById("customPaperWidth");

    const heightInput =
        document.getElementById("customPaperHeight");

    const unit = paperSettingsState.measurementUnit;

    const paper = paperSettingsState.basePaper;

    const divisor = unit === "in" ? 25.4 : 1;

    widthInput.value = Number(
        (paper.width / divisor).toFixed(4)
    );

    heightInput.value = Number(
        (paper.height / divisor).toFixed(4)
    );

}


/**
 * Apply Custom Paper Size
 */
function applyCustomPaperSize() {

    const widthInput =
        document.getElementById("customPaperWidth");

    const heightInput =
        document.getElementById("customPaperHeight");

    const unit =
        document.getElementById("customPaperUnit").value;

    const width = Number(widthInput.value);

    const height = Number(heightInput.value);

    hidePaperSizeError();


    if (
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        width <= 0 ||
        height <= 0
    ) {

        showPaperSizeError(
            "Please enter valid paper dimensions."
        );

        return;

    }


    // Convert inches to millimeters
    const multiplier = unit === "in" ? 25.4 : 1;

    const widthMM = Number(
        (width * multiplier).toFixed(2)
    );

    const heightMM = Number(
        (height * multiplier).toFixed(2)
    );


    // Limit canvas memory usage
    if (
        widthMM < 25.4 ||
        heightMM < 25.4 ||
        widthMM > 420 ||
        heightMM > 420
    ) {

        showPaperSizeError(
            "Each dimension must be between " +
            "25.4 and 420 mm (1 to approximately 16.54 inches)."
        );

        return;

    }


    paperSettingsState.selectedSize = "custom";

    paperSettingsState.basePaper = {

        name: "Custom",

        width: widthMM,

        height: heightMM

    };


    // Respect the entered orientation
    printState.orientation =
        widthMM > heightMM
            ? "landscape"
            : "portrait";


    applyPaperConfiguration();

}

/**
 * Switch Between Inches and Millimeters
 */
function changePaperMeasurementUnit(newUnit) {

    const widthInput =
        document.getElementById("customPaperWidth");

    const heightInput =
        document.getElementById("customPaperHeight");

    const previousUnit =
        paperSettingsState.measurementUnit;

    if (previousUnit === newUnit) {
        return;
    }

    const multiplier =
        newUnit === "in" ? 1 / 25.4 : 25.4;

    [widthInput, heightInput].forEach(function (input) {

        if (input.value !== "") {

            const convertedValue =
                Number(input.value) * multiplier;

            input.value = Number(
                convertedValue.toFixed(4)
            );

        }

        input.min = newUnit === "in"
            ? "1"
            : "25.4";

        input.max = newUnit === "in"
            ? String(420 / 25.4)
            : "420";

    });

    paperSettingsState.measurementUnit = newUnit;

    hidePaperSizeError();

}

/**
 * Display Paper Size Error
 */
function showPaperSizeError(message) {

    const errorContainer =
        document.getElementById("paperSizeError");

    errorContainer.textContent = message;

    errorContainer.hidden = false;

}


/**
 * Hide Paper Size Error
 */
function hidePaperSizeError() {

    const errorContainer =
        document.getElementById("paperSizeError");

    errorContainer.textContent = "";

    errorContainer.hidden = true;

}