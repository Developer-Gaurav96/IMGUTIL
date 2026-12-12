from flask import Flask, render_template, request, send_file
from utils.image_processing import compress_image

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 15 * 1024 * 1024


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/compress", methods=["GET", "POST"])
def compress():
    if request.method == "POST":
        image_file = request.files.get("image")

        if not image_file or not image_file.filename:
            return "Please select an image.", 400

        try:
            quality = request.form.get("quality", 80, type=int)
            quality = max(10, min(100, quality))

            output, image_format = compress_image(image_file, quality)

            return send_file(
                output,
                mimetype=f"image/{image_format.lower()}",
                as_attachment=True,
                download_name=f"compressed.{image_format.lower()}"
            )

        except (ValueError, OSError):
            return "Unable to compress this image. Please try another file.", 400

    return render_template("compress.html")


@app.route("/resize")
def resize():
    return render_template("resize.html")


@app.route("/convert")
def convert():
    return render_template("convert.html")


if __name__ == "__main__":
    app.run(debug=True)
