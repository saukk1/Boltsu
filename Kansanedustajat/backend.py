import json
import ssl
import sys
import urllib.error
import urllib.request

from flask import Flask, jsonify, send_from_directory

app = Flask(__name__, static_folder=None)

DATA_URL = "https://users.metropolia.fi/~peterh/mps.json"


@app.route("/")
def etusivu():
    return send_from_directory(app.root_path, "ke.html")


@app.route("/<any(ke.js,tyyli.css):tiedosto>")
def tiedostot(tiedosto):
    return send_from_directory(app.root_path, tiedosto)


@app.route("/kuvat/<path:tiedosto>")
def kuvat(tiedosto):
    return send_from_directory(app.root_path + "/kuvat", tiedosto)


@app.route("/edustajat")
def edustajat():
    try:
        varmenteet = ssl.create_default_context()
        if sys.platform == "darwin":
            varmenteet.load_verify_locations(cafile="/etc/ssl/cert.pem")
        with urllib.request.urlopen(DATA_URL, timeout=10, context=varmenteet) as vastaus:
            data = json.load(vastaus)
        return jsonify(data)
    except (urllib.error.URLError, TimeoutError, ValueError, OSError):
        return jsonify({"virhe": "Edustajatietoja ei voitu ladata."}), 503


if __name__ == "__main__":
    app.run(debug=True)
