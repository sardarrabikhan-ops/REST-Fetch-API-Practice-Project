from flask import render_template, Blueprint

web_fruits_bp = Blueprint("web_fruits", __name__)


@web_fruits_bp.get("/")
def render_fruits():
    return render_template("fruits.html")
