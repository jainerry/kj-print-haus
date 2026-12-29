/**
 * KJ Print Haus
 * Rush ID Photo Generator
 */

document.addEventListener("DOMContentLoaded", function () {

    initializePhotoUpload();

});


/**
 * Application State
 */
const rushIdState = {

    originalImage: null,
    originalFile: null,

    rotation: 0,
    zoom: 1,

    flipX: 1,
    flipY: 1,

    offsetX: 0,
    offsetY: 0,

    requestId: 0

};


/**
 * Initialize Photo Upload
 */
function initializePhotoUpload() {

    const photoInput =
        document.getElementById("photoInput");

    const browseButton =
        document.getElementById("browsePhotoBtn");

    const replaceButton =
        document.getElementById("replacePhotoBtn");

    const removeButton =
        document.getElementById("removePhotoBtn");

    const dropzone =
        document.getElementById("photoDropzone");


    /**
     * Browse Photo
     */
    browseButton.addEventListener("click", function (event) {

        event.stopPropagation();

        photoInput.click();

    });


    /**
     * Click Upload Area
     */
    dropzone.addEventListener("click", function () {

        photoInput.click();

    });


    /**
     * Select Photo
     */
    photoInput.addEventListener("change", function () {

        const file = this.files[0];

        if (file) {
            handlePhotoUpload(file);
        }

        this.value = "";

    });


    /**
     * Replace Photo
     */
    replaceButton.addEventListener("click", function () {

        photoInput.click();

    });


    /**
     * Remove Photo
     */
    removeButton.addEventListener("click", function () {

        removePhoto();

    });


    /**
     * Drag Over
     */
    dropzone.addEventListener("dragover", function (event) {

        event.preventDefault();

        dropzone.classList.add("drag-active");

    });


    /**
     * Drag Leave
     */
    dropzone.addEventListener("dragleave", function (event) {

        if (!dropzone.contains(event.relatedTarget)) {

            dropzone.classList.remove("drag-active");

        }

    });


    /**
     * Drop Photo
     */
    dropzone.addEventListener("drop", function (event) {

        event.preventDefault();

        dropzone.classList.remove("drag-active");

        const file = event.dataTransfer.files[0];

        if (file) {
            handlePhotoUpload(file);
        }

    });

}


/**
 * Validate and Load Photo
 */
function handlePhotoUpload(file) {

    const requestId = ++rushIdState.requestId;

    hidePhotoError();

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    const maxFileSize = 20 * 1024 * 1024;


    /**
     * Validate File Type
     */
    if (!allowedTypes.includes(file.type)) {

        showPhotoError(
            "Please select a JPG, PNG or WEBP image."
        );

        return;

    }


    /**
     * Validate File Size
     */
    if (file.size > maxFileSize) {

        showPhotoError(
            "The selected photo exceeds the 20 MB limit."
        );

        return;

    }


    /**
     * Create Temporary Image URL
     */
    const imageUrl = URL.createObjectURL(file);

    const image = new Image();


    image.onload = function () {

        URL.revokeObjectURL(imageUrl);

        if (requestId !== rushIdState.requestId) {
            return;
        }

        rushIdState.originalImage = image;
        rushIdState.originalFile = file;

        resetImageState();

        displayUploadedPhoto();

        updatePhotoInformation();

        drawEditorCanvas();

    };


    image.onerror = function () {

        URL.revokeObjectURL(imageUrl);

        if (requestId !== rushIdState.requestId) {
            return;
        }

        showPhotoError(
            "Unable to read the image. Please try another photo."
        );

    };


    image.src = imageUrl;

}


/**
 * Display Uploaded Photo
 */
function displayUploadedPhoto() {

    document.getElementById(
        "photoDropzone"
    ).hidden = true;

    document.getElementById(
        "uploadedPhotoContainer"
    ).hidden = false;

}


/**
 * Update Photo Information
 */
function updatePhotoInformation() {

    const image = rushIdState.originalImage;

    const file = rushIdState.originalFile;

    document.getElementById(
        "photoFileName"
    ).textContent = file.name;

    document.getElementById(
        "photoDimensions"
    ).textContent =
        `${image.naturalWidth} × ${image.naturalHeight} px`;

    document.getElementById(
        "photoFileSize"
    ).textContent = formatFileSize(file.size);

}


/**
 * Format File Size
 */
function formatFileSize(bytes) {

    if (bytes < 1024) {

        return bytes + " B";

    }

    if (bytes < 1024 * 1024) {

        return (bytes / 1024).toFixed(2) + " KB";

    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";

}


/**
 * Draw Photo on Editor Canvas
 */
function drawEditorCanvas() {

    const canvas =
        document.getElementById("editorCanvas");

    const context =
        canvas.getContext("2d");

    const image =
        rushIdState.originalImage;

    context.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    if (!image) {
        return;
    }

    /**
     * White Background
     */
    context.fillStyle = "#ffffff";

    context.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    /**
     * Maintain Original Aspect Ratio
     */
    const scale = Math.min(
        canvas.width / image.naturalWidth,
        canvas.height / image.naturalHeight
    );

    const width =
        image.naturalWidth * scale;

    const height =
        image.naturalHeight * scale;


    /**
     * Apply Image Transformations
     */
    context.save();

    context.translate(
        canvas.width / 2 + rushIdState.offsetX,
        canvas.height / 2 + rushIdState.offsetY
    );

    context.rotate(
        rushIdState.rotation * Math.PI / 180
    );

    context.scale(
        rushIdState.flipX * rushIdState.zoom,
        rushIdState.flipY * rushIdState.zoom
    );

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    context.drawImage(
        image,
        -width / 2,
        -height / 2,
        width,
        height
    );

    context.restore();

}


/**
 * Reset Image State
 */
function resetImageState() {

    rushIdState.rotation = 0;
    rushIdState.zoom = 1;

    rushIdState.flipX = 1;
    rushIdState.flipY = 1;

    rushIdState.offsetX = 0;
    rushIdState.offsetY = 0;

    document.getElementById("photoZoom").value = 100;

    document.getElementById(
        "photoZoomValue"
    ).textContent = "100%";

}


/**
 * Remove Selected Photo
 */
function removePhoto() {

    rushIdState.requestId++;

    rushIdState.originalImage = null;
    rushIdState.originalFile = null;

    resetImageState();

    drawEditorCanvas();

    document.getElementById(
        "photoDropzone"
    ).hidden = false;

    document.getElementById(
        "uploadedPhotoContainer"
    ).hidden = true;

    document.getElementById(
        "photoInput"
    ).value = "";

    document.getElementById(
        "photoFileName"
    ).textContent = "";

    document.getElementById(
        "photoDimensions"
    ).textContent = "";

    document.getElementById(
        "photoFileSize"
    ).textContent = "";

    hidePhotoError();

}


/**
 * Display Validation Error
 */
function showPhotoError(message) {

    const errorContainer =
        document.getElementById("photoUploadError");

    errorContainer.textContent = message;

    errorContainer.hidden = false;

}


/**
 * Hide Validation Error
 */
function hidePhotoError() {

    const errorContainer =
        document.getElementById("photoUploadError");

    errorContainer.textContent = "";

    errorContainer.hidden = true;

}