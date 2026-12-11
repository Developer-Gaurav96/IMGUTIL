from flask import Flask, render_template

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/compress")
def compress():
    return render_template("compress.html")

@app.route("/resize")
def resize():
    return render_template("resize.html")

@app.route("/convert")
def convert():
    return render_template("convert.html")


if __name__ == "__main__":
    app.run(debug=True)