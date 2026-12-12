
const imageInput = document.getElementById("image-input");
const uploadArea = document.getElementById("upload-area");
const browseButton = document.getElementById("browse-button");
const replaceButton = document.getElementById("replace-button");

const uploadContent = document.getElementById("upload-content");
const imagePreview = document.getElementById("image-preview");
const previewImage = document.getElementById("preview-image");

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

    imageInput.value = "";
    previewImage.src = "";
    imagePreview.hidden = true;
    uploadContent.hidden = false;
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

        previewImage.src = imageUrl;
        fileName.textContent = file.name;
        fileSize.textContent = `File size: ${formatFileSize(file.size)}`;
        fileDimensions.textContent =
            `Dimensions: ${image.naturalWidth} × ${image.naturalHeight}`;

        imagePreview.hidden = false;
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

const deleteButton = document.getElementById("delete-button");
deleteButton.addEventListener("click", () => {
    resetPreview();
});