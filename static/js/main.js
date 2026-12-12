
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
    }

    function handleImage(file) {
        if (!file) {
            return;
        }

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
        qualityValue.textContent = `${qualitySlider.value}%`;
    });

    compressButton.addEventListener("click", async function () {
        if (!currentFile) {
            showError("Please select an image first.");
            return;
        }

        const formData = new FormData();

        formData.append("image", currentFile);
        formData.append("quality", qualitySlider.value);

        compressButton.disabled = true;
        compressButton.textContent = "Compressing...";

        try {
            const response = await fetch("/compress", {
                method: "POST",
                body: formData
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message);
            }

            const blob = await response.blob();
            const downloadUrl = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `compressed.${currentFile.type.split("/")[1]}`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(downloadUrl);

        } catch (error) {
            showError(error.message || "Image compression failed.");
        } finally {
            compressButton.disabled = false;
            compressButton.textContent = "Compress image";
        }
    });
}

