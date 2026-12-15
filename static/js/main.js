const themeToggle = document.getElementById("theme-toggle");

themeToggle.addEventListener("click", function () {
    const currentTheme = document.documentElement.dataset.theme;

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = newTheme;

    localStorage.setItem("imgutil-theme", newTheme);
});

const resizeImageInput = document.getElementById("resize-image-input");

if (resizeImageInput) {
    const resizeUpload = document.getElementById("resize-upload");
    const resizeBrowseButton = document.getElementById("resize-browse-button");
    const resizeUploadContent = document.getElementById("resize-upload-content");
    const resizeEditor = document.getElementById("resize-editor");

    const resizePreviewImage = document.getElementById("resize-preview-image");
    const resizeReplaceButton = document.getElementById("resize-replace-button");

    const resizeScale = document.getElementById("resize-scale");
    const resizeScaleValue = document.getElementById("resize-scale-value");

    const resizeWidth = document.getElementById("resize-width");
    const resizeHeight = document.getElementById("resize-height");

    const resizeMaintainRatio = document.getElementById("resize-maintain-ratio");
    const resizePreventUpscaling = document.getElementById("resize-prevent-upscaling");

    const resizeDownloadButton = document.getElementById("resize-download-button");

    let resizeCurrentFile = null;
    let resizeImageUrl = null;
    let resizeOriginalWidth = 0;
    let resizeOriginalHeight = 0;

    const MAX_RESIZE_FILE_SIZE = 15 * 1024 * 1024;
    const MAX_RESIZE_PIXELS = 25 * 1000 * 1000;

    const resizeAllowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    function handleResizeImage(file) {
        if (!file) return;

        if (!resizeAllowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG or WEBP image.");
            return;
        }

        if (file.size > MAX_RESIZE_FILE_SIZE) {
            alert("Image size must be less than 15 MB.");
            return;
        }

        const imageUrl = URL.createObjectURL(file);
        const image = new Image();

        image.onload = function () {
            const width = image.naturalWidth;
            const height = image.naturalHeight;

            if (height * width > MAX_RESIZE_PIXELS) {
                URL.revokeObjectURL(imageUrl);
                alert("Image dimensions cannot exceed 25 megapixels.");
                return;
            }

            if (resizeImageUrl) {
                URL.revokeObjectURL(resizeImageUrl);
            }

            resizeCurrentFile = file;
            resizeImageUrl = imageUrl;

            resizeOriginalHeight = height;
            resizeOriginalWidth = width;

            resizePreviewImage.src = resizeImageUrl;

            resizeWidth.value = width;
            resizeHeight.value = height;

            document.getElementById("resize-original-dimensions").textContent =
                "Original: " + width + " × " + height + " px";

            document.getElementById("resize-output-dimensions").textContent =
                "Output: " + width + " × " + height + " px";

            resizeScale.max = resizePreventUpscaling.checked ? 100 : 200;
            resizeScale.value = 100;
            resizeScaleValue.textContent = "100% of original size";

            resizeUpload.hidden = true;
            resizeEditor.hidden = false;

        };

        image.onerror = function () {
            URL.revokeObjectURL(imageUrl);
            alert("Unable to open this image. Please try another file.");
        };

        image.src = imageUrl;
    }

    function updateResizeSettings() {
        const pixelLimitScale = Math.sqrt(
            MAX_RESIZE_PIXELS / (resizeOriginalWidth * resizeOriginalHeight)
        ) * 100;

        const maxScale = Math.min(
            resizePreventUpscaling.checked ? 100 : 200,
            pixelLimitScale
        );

        resizeScale.max = maxScale;

        let scale = Number(resizeScale.value);

        if (scale > maxScale) {
            scale = maxScale;
            resizeScale.value = scale;
        }

        const outputWidth = Math.round(resizeOriginalWidth * scale / 100);
        const outputHeight = Math.round(resizeOriginalHeight * scale / 100);

        resizeScaleValue.textContent = scale + "% of original size";

        resizeWidth.value = outputWidth;
        resizeHeight.value = outputHeight;

        document.getElementById("resize-output-dimensions").textContent =
            "Output: " + outputWidth + " × " + outputHeight + " px";

    }

    function updateResizeDimensions() {
        const width = Number(resizeWidth.value);
        const height = Number(resizeHeight.value);

        document.getElementById("resize-output-dimensions").textContent =
            "Output: " + width + " × " + height + " px";

        const widthScale = width / resizeOriginalWidth * 100;
        const heightScale = height / resizeOriginalHeight * 100;

        resizeScaleValue.textContent =
            Math.round((widthScale + heightScale) / 2) + "% of original size";
    }

    resizeScale.addEventListener("input", updateResizeSettings);

    resizePreventUpscaling.addEventListener("change", updateResizeSettings);

    resizeWidth.addEventListener("input", function () {
        let width = Number(resizeWidth.value);

        if (width < 1) return;

        const maxWidth = resizeOriginalWidth *
            (resizePreventUpscaling.checked ? 1 : 2);

        if (width > maxWidth) {
            width = maxWidth;
            resizeWidth.value = width;
        }

        if (resizeMaintainRatio.checked) {
            let height = Math.round(
                width * resizeOriginalHeight / resizeOriginalWidth
            );

            resizeHeight.value = height;
        }

    });

    resizeHeight.addEventListener("input", function () {
        let height = Number(resizeHeight.value);

        if (height < 1) return;

        const maxHeight = resizeOriginalHeight *
            (resizePreventUpscaling.checked ? 1 : 2);

        if (height > maxHeight) {
            height = maxHeight;
            resizeHeight.value = height;
        }

        if (resizeMaintainRatio.checked) {
            let width = Math.round(
                height * resizeOriginalWidth / resizeOriginalHeight
            );

            resizeWidth.value = width;
        }

        updateResizeDimensions();
    });


    resizeDownloadButton.addEventListener("click", function () {
        if (!resizeCurrentFile || !resizeImageUrl) {
            alert("Please select an image first.");
            return;
        }

        const width = Number(resizeWidth.value);
        const height = Number(resizeHeight.value);

        if (
            !Number.isInteger(width) ||
            !Number.isInteger(height) ||
            width < 1 ||
            height < 1
        ) {
            alert("Please enter valid image dimensions.");
            return;
        }

        if (width * height > MAX_RESIZE_PIXELS) {
            alert("Output dimensions cannot exceed 25 megapixels.");
            return;
        }

        const image = new Image();

        image.onload = function () {
            const canvas = document.createElement("canvas");

            canvas.width = width;
            canvas.height = height;

            const context = canvas.getContext("2d");

            context.drawImage(image, 0, 0, width, height);

            canvas.toBlob(function (blob) {
                if (!blob) {
                    alert("Unable to resize this image.");
                    return;
                }

                const downloadUrl = URL.createObjectURL(blob);
                const link = document.createElement("a");

                const extension = resizeCurrentFile.type.split("/")[1];

                link.href = downloadUrl;
                link.download = "resized-image." + extension;

                document.body.appendChild(link);
                link.click();
                link.remove();

                setTimeout(function () {
                    URL.revokeObjectURL(downloadUrl);
                }, 1000);

            }, resizeCurrentFile.type);
        };

        image.onerror = function () {
            alert("Unable to resize this image.");
        };

        image.src = resizeImageUrl;
    });

    resizeBrowseButton.addEventListener("click", function () {
        resizeImageInput.click();
    });

    resizeReplaceButton.addEventListener("click", function () {
        resizeImageInput.click();
    });

    resizeImageInput.addEventListener("change", function () {
        handleResizeImage(this.files[0]);
        this.value = "";
    });

    resizeUpload.addEventListener("dragover", function (event) {
        event.preventDefault();
        resizeUpload.classList.add("drag-over");
    });

    resizeUpload.addEventListener("dragleave", function () {
        resizeUpload.classList.remove("drag-over");
    });

    resizeUpload.addEventListener("drop", function (event) {
        event.preventDefault();
        resizeUpload.classList.remove("drag-over");

        handleResizeImage(event.dataTransfer.files[0]);
    });
}


const imageInput = document.getElementById("image-input");

if (imageInput) {
    const uploadArea = document.getElementById("upload-area");
    const browseButton = document.getElementById("browse-button");
    const replaceButton = document.getElementById("replace-button");
    const deleteButton = document.getElementById("delete-button");

    const imagePreview = document.getElementById("image-preview");
    const compressionSettings = document.getElementById("compression-settings");
    const qualitySlider = document.getElementById("quality-slider");
    const qualityValue = document.getElementById("quality-value");
    const formatNote = document.getElementById("format-note");
    const previewImage = document.getElementById("preview-image");

    const compressButton = document.getElementById("compress-button");

    const compressionResults = document.getElementById("compression-results");
    const originalSize = document.getElementById("original-size");
    const compressedSize = document.getElementById("compressed-size");
    const spaceSaved = document.getElementById("space-saved");
    const downloadButton = document.getElementById("download-button");

    const compressedPreviewTrigger = document.getElementById("compressed-preview-trigger");
    const compressedPreviewImage = document.getElementById("compressed-preview-image");

    const imageModal = document.getElementById("image-modal");
    const modalImage = document.getElementById("modal-image");

    let compressedImageUrl = null;

    async function compressImage(file, quality) {
        const image = new Image();
        const imageUrl = URL.createObjectURL(file);

        try {
            image.src = imageUrl;

            await new Promise(function (resolve, reject) {
                image.onload = resolve;
                image.onerror = reject;
            });

            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;

            const context = canvas.getContext("2d");
            context.drawImage(image, 0, 0);

            const blob = await new Promise(function (resolve) {
                canvas.toBlob(resolve, file.type, quality / 100);
            });

            if (!blob) {
                throw new Error("Unable to compress this image.");
            }

            return blob;

        } finally {
            URL.revokeObjectURL(imageUrl);
        }
    }

    const fileName = document.getElementById("file-name");
    const fileSize = document.getElementById("file-size");
    const fileDimensions = document.getElementById("file-dimensions");

    const MAX_FILE_SIZE = 15 * 1024 * 1024;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    let currentImageUrl = null;
    let currentFile = null;

    function formatFileSize(size) {
        if (size < 1024 * 1024) {
            return `${(size / 1024).toFixed(1)} KB`;
        }

        return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    }

    function showError(message) {
        alert(message);
    }

    function resetPreview() {
        if (currentImageUrl) {
            URL.revokeObjectURL(currentImageUrl);
            currentImageUrl = null;
        }

        currentFile = null;
        imageInput.value = "";
        previewImage.src = "";
        imagePreview.hidden = true;
        compressionSettings.hidden = true;

        qualitySlider.disabled = false;
        qualitySlider.value = 80;
        qualityValue.textContent = "80%";
        formatNote.textContent =
            "Higher quality usually produces a larger file.";

        compressionResults.hidden = true;

        compressedPreviewImage.src = "";
        modalImage.src = "";
        closeImageModal();

        if (compressedImageUrl) {
            URL.revokeObjectURL(compressedImageUrl);
            compressedImageUrl = null;
        }
    }

    function handleImage(file) {
        if (!file) {
            return;
        }

        compressionResults.hidden = true;

        if (compressedImageUrl) {
            URL.revokeObjectURL(compressedImageUrl);
            compressedImageUrl = null;
        }

        compressedPreviewImage.src = "";
        modalImage.src = "";
        closeImageModal();

        if (!allowedTypes.includes(file.type)) {
            showError("Please select a JPEG, PNG or WEBP image.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            showError("Image size must be 15 MB or less.");
            return;
        }

        const imageUrl = URL.createObjectURL(file);
        const image = new Image();

        image.onload = function () {
            if (currentImageUrl) {
                URL.revokeObjectURL(currentImageUrl);
            }

            currentImageUrl = imageUrl;
            currentFile = file;

            previewImage.src = imageUrl;
            fileName.textContent = file.name;
            fileSize.textContent = `File size: ${formatFileSize(file.size)}`;
            fileDimensions.textContent =
                `Dimensions: ${image.naturalWidth} × ${image.naturalHeight}`;

            imagePreview.hidden = false;

            compressionSettings.hidden = false;

            const isPng = file.type === "image/png";

            qualitySlider.disabled = isPng;
            qualityValue.textContent = isPng ? "Lossless" : `${qualitySlider.value}%`;

            formatNote.textContent = isPng
                ? "PNG uses lossless optimisation. Quality adjustment is not available."
                : "Higher quality usually produces a larger file.";
        };

        image.onerror = function () {
            URL.revokeObjectURL(imageUrl);
            showError("This image could not be opened. Try another file.");
        };

        image.src = imageUrl;
    }

    browseButton.addEventListener("click", function () {
        imageInput.click();
    });

    replaceButton.addEventListener("click", function () {
        imageInput.value = "";
        imageInput.click();
    });

    imageInput.addEventListener("change", function () {
        handleImage(imageInput.files[0]);
    });

    uploadArea.addEventListener("dragover", function (event) {
        event.preventDefault();
        uploadArea.classList.add("drag-over");
    });

    uploadArea.addEventListener("dragleave", function (event) {
        if (!uploadArea.contains(event.relatedTarget)) {
            uploadArea.classList.remove("drag-over");
        }
    });

    uploadArea.addEventListener("drop", function (event) {
        event.preventDefault();
        uploadArea.classList.remove("drag-over");

        const file = event.dataTransfer.files[0];
        handleImage(file);
    });

    deleteButton.addEventListener("click", function () {
        resetPreview();
    });

    qualitySlider.addEventListener("input", function () {
        if (!qualitySlider.disabled) {
            qualityValue.textContent = `${qualitySlider.value}%`;
        }
    });

    compressButton.addEventListener("click", async function () {
        if (!currentFile) {
            showError("Please select an image first.");
            return;
        }

        compressButton.disabled = true;
        compressButton.textContent = "Compressing...";

        try {
            const blob = await compressImage(currentFile, qualitySlider.value);

            if (compressedImageUrl) {
                URL.revokeObjectURL(compressedImageUrl);
            }

            compressedImageUrl = URL.createObjectURL(blob);

            compressedPreviewImage.src = compressedImageUrl;
            modalImage.src = compressedImageUrl;

            const savedBytes = currentFile.size - blob.size;
            const savedPercentage = (savedBytes / currentFile.size) * 100;

            originalSize.textContent = formatFileSize(currentFile.size);
            compressedSize.textContent = formatFileSize(blob.size);

            spaceSaved.textContent = savedBytes > 0
                ? `${savedPercentage.toFixed(1)}% saved`
                : `${Math.abs(savedPercentage).toFixed(1)}% larger`;

            compressionResults.hidden = false;

        } catch (error) {
            showError(error.message || "Image Compression failed.");
        } finally {
            compressButton.disabled = false;
            compressButton.textContent = "Compress image";
        }
    });

    downloadButton.addEventListener("click", function () {
        if (!compressedImageUrl || !currentFile) {
            return;
        }

        const link = document.createElement("a");
        link.href = compressedImageUrl;
        link.download = `compressed.${currentFile.type.split("/")[1]}`;

        document.body.appendChild(link);
        link.click();
        link.remove();
    });

    compressedPreviewTrigger.addEventListener("click", function () {
        if (!compressedImageUrl) {
            return;
        }

        imageModal.hidden = false;
        document.body.style.overflow = "hidden";
    });

    function closeImageModal() {
        imageModal.hidden = true;
        document.body.style.overflow = "";
    }

    imageModal.addEventListener("click", function (event) {
        if (event.target === imageModal) {
            closeImageModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !imageModal.hidden) {
            closeImageModal();
        }
    });
}

