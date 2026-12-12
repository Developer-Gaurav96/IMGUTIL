from io import BytesIO

from PIL import Image, ImageOps

def compress_image(image_file, quality=80):
    image_file.seek(0)

    with Image.open(image_file) as original:

        image_format = original.format

        if image_format not in ("JPEG", "PNG", "WEBP"):
            raise ValueError("Unsupported image format.")

        if getattr(original, "n_frames", 1) > 1:
            raise ValueError("Animated images are not supported.")

        image = ImageOps.exif_transpose(original)

        if image_format == "JPEG":
            image = image.convert("RGB")

        elif image_format == "WEBP":
            if image.mode not in ("RGB", "RGBA"):
                image = image.convert("RGBA" if "transparency" in image.info else "RGB")

        output = BytesIO()

        save_options = {}

        if image_format == "JPEG":
            save_options = {
                "quality": quality,
                "optimize": True,
                "progressive": True
            }

        elif image_format == "WEBP":
            save_options = {
                "optimize": True,
                "compress_level": 9
            }

        image.save(output, format=image_format, **save_options)

        output.seek(0)

        return output, image_format