from flask import Flask


def create_app():

    from app.routes import api_bp, web_bp

    app = Flask(__name__)

    app.secret_key = "-8-14m2m#$@!$&*(&hgnnMFXHjfclnaov3!%#^$$#!"

    app.register_blueprint(api_bp)
    app.register_blueprint(web_bp)

    return app
