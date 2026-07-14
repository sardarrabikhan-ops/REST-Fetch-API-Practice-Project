from flask import Blueprint
from app.routes.web import web_fruits_bp, web_vegetables_bp

web_bp = Blueprint("web", __name__)

web_bp.register_blueprint(web_fruits_bp)
web_bp.register_blueprint(web_vegetables_bp)