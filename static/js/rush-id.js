/**
 * KJ Print Haus
 * Rush ID Photo Generator
 */

document.addEventListener("DOMContentLoaded", function () {

    initializePhotoUpload();
    initializePhotoEditor();
    initializePhotoDragging();
    initializeMouseWheelZoom();
    initializeKeyboardControls();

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

        setEditingToolsEnabled(true);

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
 * Render Photo Editor Canvas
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

        if (typeof requestPrintPreviewUpdate === "function") {
            requestPrintPreviewUpdate();
        }

        return;
    }

    // Calculate image dimensions
    const dimensions = getPhotoDimensions();

    // Apply positioning boundaries
    constrainPhotoPosition();

    // White background
    context.fillStyle = "#ffffff";

    context.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Save original canvas state
    context.save();

    // Apply photo position
    context.translate(
        canvas.width / 2 + rushIdState.offsetX,
        canvas.height / 2 + rushIdState.offsetY
    );

    // Apply rotation
    context.rotate(
        rushIdState.rotation * Math.PI / 180
    );

    // Apply zoom and flipping
    context.scale(
        rushIdState.flipX * rushIdState.zoom,
        rushIdState.flipY * rushIdState.zoom
    );

    // High quality rendering
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    // Draw image
    context.drawImage(
        image,
        -dimensions.width / 2,
        -dimensions.height / 2,
        dimensions.width,
        dimensions.height
    );

    // Restore canvas state
    context.restore();

    // Synchronize with print preview
    if (typeof requestPrintPreviewUpdate === "function") {

        requestPrintPreviewUpdate();

    }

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

    setEditingToolsEnabled(false);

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

/**
 * Enable or Disable Photo Editing Tools
 */
function setEditingToolsEnabled(enabled) {

    const tools = [
        "rotateLeftBtn",
        "rotateRightBtn",
        "flipHorizontalBtn",
        "flipVerticalBtn",
        "resetPhotoBtn",
        "photoZoom"
    ];

    tools.forEach(function (id) {

        const element = document.getElementById(id);

        if (element) {
            element.disabled = !enabled;
        }

    });

}

/**
 * Initialize Photo Editing Controls
 */
function initializePhotoEditor() {

    const rotateLeftBtn =
        document.getElementById("rotateLeftBtn");

    const rotateRightBtn =
        document.getElementById("rotateRightBtn");

    const flipHorizontalBtn =
        document.getElementById("flipHorizontalBtn");

    const flipVerticalBtn =
        document.getElementById("flipVerticalBtn");

    const resetPhotoBtn =
        document.getElementById("resetPhotoBtn");

    const photoZoom =
        document.getElementById("photoZoom");


    /**
     * Initially disable editing tools
     */
    setEditingToolsEnabled(false);


    /**
     * Rotate Left
     */
    rotateLeftBtn.addEventListener("click", function () {

        rotatePhoto(-90);

    });


    /**
     * Rotate Right
     */
    rotateRightBtn.addEventListener("click", function () {

        rotatePhoto(90);

    });


    /**
     * Flip Horizontally
     */
    flipHorizontalBtn.addEventListener(
        "click",
        function () {

            flipPhoto("horizontal");

        }
    );


    /**
     * Flip Vertically
     */
    flipVerticalBtn.addEventListener(
        "click",
        function () {

            flipPhoto("vertical");

        }
    );


    /**
     * Reset Photo
     */
    resetPhotoBtn.addEventListener("click", function () {

        resetPhotoAdjustments();

    });


    /**
     * Zoom Slider
     */
    photoZoom.addEventListener("input", function () {

        updatePhotoZoom(Number(this.value));

    });

}

/**
 * Rotate Photo
 */
function rotatePhoto(degrees) {

    if (!rushIdState.originalImage) {
        return;
    }

    rushIdState.rotation =
        (rushIdState.rotation + degrees + 360) % 360;

    drawEditorCanvas();

}

/**
 * Flip Photo
 */
function flipPhoto(direction) {

    if (!rushIdState.originalImage) {
        return;
    }

    const rotatedSideways =
        rushIdState.rotation % 180 !== 0;

    if (direction === "horizontal") {

        if (rotatedSideways) {

            rushIdState.flipY *= -1;

        } else {

            rushIdState.flipX *= -1;

        }

    }

    if (direction === "vertical") {

        if (rotatedSideways) {

            rushIdState.flipX *= -1;

        } else {

            rushIdState.flipY *= -1;

        }

    }

    drawEditorCanvas();

}

/**
 * Update Photo Zoom
 */
function updatePhotoZoom(percentage) {

    if (!rushIdState.originalImage) {
        return;
    }

    const zoomSlider =
        document.getElementById("photoZoom");

    const zoomLabel =
        document.getElementById("photoZoomValue");

    const minimumZoom = Number(zoomSlider.min);

    const maximumZoom = Number(zoomSlider.max);

    const zoomPercentage = Math.min(
        maximumZoom,
        Math.max(minimumZoom, percentage)
    );

    rushIdState.zoom = zoomPercentage / 100;

    zoomSlider.value = zoomPercentage;

    zoomLabel.textContent = `${zoomPercentage}%`;

    drawEditorCanvas();

}

/**
 * Reset All Photo Adjustments
 */
function resetPhotoAdjustments() {

    if (!rushIdState.originalImage) {
        return;
    }

    resetImageState();

    drawEditorCanvas();

}

/**
 * Calculate Displayed Photo Dimensions
 */
function getPhotoDimensions() {

    const canvas =
        document.getElementById("editorCanvas");

    const image = rushIdState.originalImage;

    if (!image) {
        return null;
    }

    const rotatedSideways =
        rushIdState.rotation % 180 !== 0;

    const originalWidth = image.naturalWidth;

    const originalHeight = image.naturalHeight;

    const rotatedWidth = rotatedSideways
        ? originalHeight
        : originalWidth;

    const rotatedHeight = rotatedSideways
        ? originalWidth
        : originalHeight;

    const scale = Math.min(
        canvas.width / rotatedWidth,
        canvas.height / rotatedHeight
    );

    return {

        width: originalWidth * scale,

        height: originalHeight * scale,

        displayedWidth:
            rotatedWidth * scale * rushIdState.zoom,

        displayedHeight:
            rotatedHeight * scale * rushIdState.zoom

    };

}

/**
 * Restrict Photo Movement
 */
function constrainPhotoPosition() {

    const canvas =
        document.getElementById("editorCanvas");

    const dimensions = getPhotoDimensions();

    if (!dimensions) {
        return;
    }

    const maxOffsetX = Math.abs(
        dimensions.displayedWidth - canvas.width
    ) / 2;

    const maxOffsetY = Math.abs(
        dimensions.displayedHeight - canvas.height
    ) / 2;

    rushIdState.offsetX = Math.max(
        -maxOffsetX,
        Math.min(maxOffsetX, rushIdState.offsetX)
    );

    rushIdState.offsetY = Math.max(
        -maxOffsetY,
        Math.min(maxOffsetY, rushIdState.offsetY)
    );

}

/**
 * Initialize Photo Dragging
 * Supports mouse, touchscreen and stylus
 */
function initializePhotoDragging() {

    const canvas =
        document.getElementById("editorCanvas");

    if (!canvas) {
        return;
    }

    let activePointerId = null;

    let startX = 0;
    let startY = 0;

    let initialOffsetX = 0;
    let initialOffsetY = 0;


    /**
     * Start Dragging
     */
    canvas.addEventListener(
        "pointerdown",
        function (event) {

            if (!rushIdState.originalImage) {
                return;
            }

            if (activePointerId !== null) {
                return;
            }

            if (!event.isPrimary || event.button !== 0) {
                return;
            }

            event.preventDefault();

            canvas.focus({
                preventScroll: true
            });

            activePointerId = event.pointerId;

            startX = event.clientX;
            startY = event.clientY;

            initialOffsetX = rushIdState.offsetX;
            initialOffsetY = rushIdState.offsetY;

            canvas.setPointerCapture(event.pointerId);

            canvas.classList.add("is-dragging");

        }
    );


    /**
     * Move Photo
     */
    canvas.addEventListener(
        "pointermove",
        function (event) {

            if (activePointerId !== event.pointerId) {
                return;
            }

            if (!rushIdState.originalImage) {
                return;
            }

            const rect = canvas.getBoundingClientRect();

            const scaleX = canvas.width / rect.width;

            const scaleY = canvas.height / rect.height;

            const deltaX =
                (event.clientX - startX) * scaleX;

            const deltaY =
                (event.clientY - startY) * scaleY;

            rushIdState.offsetX =
                initialOffsetX + deltaX;

            rushIdState.offsetY =
                initialOffsetY + deltaY;

            drawEditorCanvas();

        }
    );


    /**
     * Stop Dragging
     */
    function stopDragging(event) {

        if (activePointerId !== event.pointerId) {
            return;
        }

        activePointerId = null;

        canvas.classList.remove("is-dragging");

        if (canvas.hasPointerCapture(event.pointerId)) {

            canvas.releasePointerCapture(event.pointerId);

        }

    }

    canvas.addEventListener(
        "pointerup",
        stopDragging
    );

    canvas.addEventListener(
        "pointercancel",
        stopDragging
    );

    canvas.addEventListener(
        "lostpointercapture",
        stopDragging
    );


    /**
     * Double Click to Reset
     */
    canvas.addEventListener(
        "dblclick",
        function () {

            if (!rushIdState.originalImage) {
                return;
            }

            resetPhotoAdjustments();

        }
    );

}

/**
 * Initialize Mouse Wheel Zoom
 */
function initializeMouseWheelZoom() {

    const canvas =
        document.getElementById("editorCanvas");

    if (!canvas) {
        return;
    }

    canvas.addEventListener(
        "wheel",
        function (event) {

            if (!rushIdState.originalImage) {
                return;
            }

            // Preserve browser zoom shortcuts
            if (event.ctrlKey || event.metaKey) {
                return;
            }

            if (event.deltaY === 0) {
                return;
            }

            event.preventDefault();

            const currentZoom = Math.round(
                rushIdState.zoom * 100
            );

            const zoomStep = event.shiftKey ? 1 : 5;

            const newZoom = event.deltaY < 0
                ? currentZoom + zoomStep
                : currentZoom - zoomStep;

            updatePhotoZoom(newZoom);

        },
        {
            passive: false
        }
    );

}

/**
 * Initialize Keyboard Controls
 */
function initializeKeyboardControls() {

    const canvas =
        document.getElementById("editorCanvas");

    if (!canvas) {
        return;
    }

    canvas.addEventListener(
        "keydown",
        function (event) {

            if (!rushIdState.originalImage) {
                return;
            }

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.altKey
            ) {
                return;
            }

            const step = event.shiftKey ? 10 : 1;

            switch (event.key) {

                case "ArrowLeft":

                    rushIdState.offsetX -= step;

                    break;

                case "ArrowRight":

                    rushIdState.offsetX += step;

                    break;

                case "ArrowUp":

                    rushIdState.offsetY -= step;

                    break;

                case "ArrowDown":

                    rushIdState.offsetY += step;

                    break;

                case "+":
                case "=":

                    updatePhotoZoom(
                        Math.round(rushIdState.zoom * 100) + 5
                    );

                    break;

                case "-":

                    updatePhotoZoom(
                        Math.round(rushIdState.zoom * 100) - 5
                    );

                    break;

                case "0":

                    resetPhotoAdjustments();

                    break;

                default:

                    return;

            }

            event.preventDefault();

            drawEditorCanvas();

        }
    );

}