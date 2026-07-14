from flask import render_template, Blueprint

web_vegetables_bp = Blueprint("web_vegetables", __name__, url_prefix="/vegetables")


@web_vegetables_bp.get("/")
def render_vegetables():
    return render_template("vegetables.html")
