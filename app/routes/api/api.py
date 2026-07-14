from flask import Blueprint
from app.routes.api import api_fruits_bp, api_vegetables_bp

api_bp = Blueprint("api", __name__, url_prefix="/api")

api_bp.register_blueprint(api_fruits_bp)
api_bp.register_blueprint(api_vegetables_bp)