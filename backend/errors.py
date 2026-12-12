"""Every error leaves the API in the same shape:
{"error": {"message": "...", "fields": {"email": "..."}}}
"""
from flask import jsonify
from pymongo.errors import PyMongoError
from werkzeug.exceptions import HTTPException


class ApiError(Exception):
    def __init__(self, message, status=400, fields=None):
        super().__init__(message)
        self.message, self.status, self.fields = message, status, fields or {}


def _response(message, status, fields=None):
    return jsonify(error={"message": message, "fields": fields or {}}), status


def register_error_handlers(app):
    @app.errorhandler(ApiError)
    def api_error(err):
        return _response(err.message, err.status, err.fields)

    @app.errorhandler(HTTPException)
    def http_error(err):  # 404, 405, 413 ...
        messages = {404: "Not found.", 405: "Method not allowed.", 413: "File or request is too large."}
        return _response(messages.get(err.code, err.description), err.code)

    @app.errorhandler(PyMongoError)
    def database_error(err):
        app.logger.exception(err)
        return _response("The database is not available right now. Please try again.", 503)

    @app.errorhandler(Exception)
    def unexpected_error(err):  # last line of defence: log it, never leak details
        app.logger.exception(err)
        return _response("Something went wrong on our side. Please try again.", 500)
