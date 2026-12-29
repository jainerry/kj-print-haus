/**
 * KJ Print Haus
 * Print Preview and Layout Engine
 */

document.addEventListener("DOMContentLoaded", function () {

    initializePrintPreview();

});


/**
 * Default Print Configuration
 * All physical dimensions use millimeters.
 */
const printState = {

    dpi: 300,

    paper: {
        name: "4R",
        width: 101.6,
        height: 152.4
    },

    orientation: "portrait",

    photo: {
        width: 50.8,
        height: 50.8,
        quantity: 2
    },

    margin: 3,

    spacing: 2,

    cuttingGuides: true,

    photoBorders: false,

    previewZoom: 1

};


/**
 * Initialize Print Preview
 */
function initializePrintPreview() {

    renderPrintPreview();

}


/**
 * Convert Millimeters to Pixels
 */
function mmToPixels(mm) {

    return Math.round(
        (mm / 25.4) * printState.dpi
    );

}


/**
 * Convert Inches to Pixels
 */
function inchesToPixels(inches) {

    return Math.round(
        inches * printState.dpi
    );

}

/**
 * Calculate Photo Layout
 */
function calculatePhotoLayout() {

    const paperWidth = printState.paper.width;

    const paperHeight = printState.paper.height;

    const photoWidth = printState.photo.width;

    const photoHeight = printState.photo.height;

    const margin = printState.margin;

    const spacing = printState.spacing;

    const quantity = printState.photo.quantity;


    // Printable area
    const availableWidth =
        paperWidth - (margin * 2);

    const availableHeight =
        paperHeight - (margin * 2);


    // Calculate maximum columns
    const columns = Math.max(
        0,
        Math.floor(
            (availableWidth + spacing) /
            (photoWidth + spacing)
        )
    );


    // Calculate maximum rows
    const rows = Math.max(
        0,
        Math.floor(
            (availableHeight + spacing) /
            (photoHeight + spacing)
        )
    );


    // Maximum photo capacity
    const capacity = columns * rows;


    // Actual number of displayed photos
    const totalPhotos = Math.min(
        quantity,
        capacity
    );


    const positions = [];


    for (let index = 0; index < totalPhotos; index++) {

        const column = index % columns;

        const row = Math.floor(index / columns);

        const x =
            margin + column * (photoWidth + spacing);

        const y =
            margin + row * (photoHeight + spacing);

        positions.push({

            x: mmToPixels(x),

            y: mmToPixels(y),

            width: mmToPixels(photoWidth),

            height: mmToPixels(photoHeight)

        });

    }


    return {

        columns,
        rows,
        capacity,
        totalPhotos,
        positions

    };

}

/**
 * Draw Edited Photo on Print Canvas
 */
function drawPrintablePhoto(context, position) {

    const image = rushIdState.originalImage;

    if (!image) {
        return;
    }

    const editorCanvas =
        document.getElementById("editorCanvas");

    const dimensions = getPhotoDimensions();

    if (!dimensions) {
        return;
    }

    const scaleX =
        position.width / editorCanvas.width;

    const scaleY =
        position.height / editorCanvas.height;

    // Uniform scaling prevents image distortion.
    const outputScale = Math.min(scaleX, scaleY);


    context.save();


    // Restrict drawing to photo boundaries
    context.beginPath();

    context.rect(
        position.x,
        position.y,
        position.width,
        position.height
    );

    context.clip();


    // White photo background
    context.fillStyle = "#ffffff";

    context.fillRect(
        position.x,
        position.y,
        position.width,
        position.height
    );


    // Apply edited position
    context.translate(

        position.x +
        position.width / 2 +
        rushIdState.offsetX * outputScale,

        position.y +
        position.height / 2 +
        rushIdState.offsetY * outputScale

    );


    // Apply rotation
    context.rotate(
        rushIdState.rotation * Math.PI / 180
    );


    // Apply flipping and zoom
    context.scale(

        rushIdState.flipX *
        rushIdState.zoom *
        outputScale,

        rushIdState.flipY *
        rushIdState.zoom *
        outputScale

    );


    // High quality image rendering
    context.imageSmoothingEnabled = true;

    context.imageSmoothingQuality = "high";


    // Draw from the original image
    context.drawImage(

        image,

        -dimensions.width / 2,

        -dimensions.height / 2,

        dimensions.width,

        dimensions.height

    );


    context.restore();

}

/**
 * Render Print Preview
 */
function renderPrintPreview() {

    const canvas =
        document.getElementById("printCanvas");

    const previewPaper =
        document.getElementById("previewPaper");

    const emptyPaperGuide =
        document.getElementById("emptyPaperGuide");

    if (!canvas || !previewPaper || !emptyPaperGuide) {
        return;
    }


    const context = canvas.getContext("2d");


    // Calculate actual paper resolution
    const paperWidth =
        mmToPixels(printState.paper.width);

    const paperHeight =
        mmToPixels(printState.paper.height);


    // Update canvas dimensions when necessary
    if (canvas.width !== paperWidth) {
        canvas.width = paperWidth;
    }

    if (canvas.height !== paperHeight) {
        canvas.height = paperHeight;
    }


    // Maintain physical paper aspect ratio
    previewPaper.style.aspectRatio =
        `${paperWidth} / ${paperHeight}`;


    // Clear previous layout
    context.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // White paper background
    context.fillStyle = "#ffffff";

    context.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // Empty preview
    if (!rushIdState.originalImage) {

        canvas.hidden = true;

        emptyPaperGuide.hidden = false;

        updatePrintInformation(0);

        return;

    }


    // Display printable layout
    canvas.hidden = false;

    emptyPaperGuide.hidden = true;


    // Calculate photo positions
    const layout = calculatePhotoLayout();


    // Draw each photo
    layout.positions.forEach(function (position) {

        drawPrintablePhoto(context, position);

        if (printState.cuttingGuides) {

            drawPhotoCuttingGuide(
                context,
                position
            );

        }

    });


    // Update footer information
    updatePrintInformation(layout.totalPhotos);

}

/**
 * Draw Basic Photo Cutting Guides
 */
function drawPhotoCuttingGuide(context, position) {

    context.save();

    context.strokeStyle = "#94a3b8";

    context.lineWidth = 1;

    context.setLineDash([6, 5]);

    context.strokeRect(

        position.x,

        position.y,

        position.width,

        position.height

    );

    context.restore();

}

/**
 * Update Print Preview Information
 */
function updatePrintInformation(photoCount) {

    const paperInfo =
        document.getElementById("paperInfo");

    const photoCountElement =
        document.getElementById("photoCount");

    const resolutionInfo =
        document.getElementById("resolutionInfo");


    const widthInches =
        Number(
            (printState.paper.width / 25.4)
                .toFixed(2)
        );

    const heightInches =
        Number(
            (printState.paper.height / 25.4)
                .toFixed(2)
        );


    paperInfo.textContent =
        `${printState.paper.name} · ` +
        `${widthInches} × ${heightInches} in`;


    photoCountElement.textContent =
        `${photoCount} ` +
        `${photoCount === 1 ? "photo" : "photos"}`;


    resolutionInfo.textContent =
        `${printState.dpi} DPI`;

}

/**
 * Schedule Live Preview Rendering
 */
let previewAnimationFrame = null;


function requestPrintPreviewUpdate() {

    if (previewAnimationFrame !== null) {
        return;
    }

    previewAnimationFrame =
        window.requestAnimationFrame(function () {

            previewAnimationFrame = null;

            renderPrintPreview();

        });

}