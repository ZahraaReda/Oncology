"""Backend entry point:  flask run --debug"""
from flask import Flask, jsonify, request

import db
from config import load_config
from errors import ApiError, register_error_handlers
from routes import appointments, auth, dashboard, oauth, patient_portal, patients


def create_app(overrides=None):
    app = Flask(__name__)
    app.config.update(load_config())
    app.config.update(overrides or {})
    db.init_app(app)
    register_error_handlers(app)

    @app.before_request
    def block_cross_site_requests():
        """CSRF protection: other websites cannot add a custom header to a request."""
        unsafe = request.method not in ("GET", "HEAD", "OPTIONS")
        apple_callback = request.path == "/api/auth/oauth/apple/callback"
        if unsafe and not apple_callback and request.headers.get("X-Requested-With") != "fetch":
            raise ApiError("Request blocked.", 403)

    @app.after_request
    def security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        if request.path.startswith("/api/"):
            response.headers.setdefault("Cache-Control", "no-store")
        return response

    @app.get("/api/health")
    def health():
        return jsonify(status="ok")

    # Teammates: add your blueprint here.
    for module in (auth, oauth, patients, appointments, dashboard, patient_portal):
        app.register_blueprint(module.bp)

    return app
