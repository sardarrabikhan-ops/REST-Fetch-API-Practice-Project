from app.routes.api.data import VEGETABLES, NEW_CREATION_VEGETABLES
from app.utils import (
    find_item_by_id,
    update_item,
    validate_data,
    delete_item,
    validate_count,
    filter_items,
    validate_patch_data,
    patch_item,
)
from flask import Blueprint, jsonify, request

api_vegetables_bp = Blueprint("api_vegetables", __name__, url_prefix="/vegetables")


@api_vegetables_bp.get("/")
def get_all_vegetables():

    name = request.args.get("name")
    taste = request.args.get("taste")
    location = request.args.get("location")

    data = filter_items(VEGETABLES, name, taste, location)
    return jsonify(data), 200


@api_vegetables_bp.get("/templates/<int:count>")
def get_new_vegetable(count):

    errors = validate_count(count, NEW_CREATION_VEGETABLES)

    if errors:
        return jsonify(errors), 400

    return (
        jsonify(
            {
                "name": NEW_CREATION_VEGETABLES[count]["name"],
                "taste": NEW_CREATION_VEGETABLES[count]["taste"],
                "location": NEW_CREATION_VEGETABLES[count]["location"],
            }
        ),
        200,
    )


@api_vegetables_bp.get("/<int:vegetable_id>")
def get_vegetable(vegetable_id):

    vegetable = find_item_by_id(VEGETABLES, vegetable_id)

    if vegetable:
        return jsonify(vegetable), 200
    return jsonify({"errors": {"message": "Vegetable not found"}}), 404


@api_vegetables_bp.post("/")
def create_vegetable():

    data = request.get_json()

    errors = validate_data(data)

    if errors:
        return jsonify(errors), 400

    new_vegetable = {
        "id": max(vegetable["id"] for vegetable in VEGETABLES) + 1,
        "name": data["name"],
        "taste": data["taste"],
        "location": data["location"],
    }

    VEGETABLES.append(new_vegetable)

    return jsonify(new_vegetable), 201


@api_vegetables_bp.put("/<int:vegetable_id>")
def replace_vegetable(vegetable_id):

    vegetable = find_item_by_id(VEGETABLES, vegetable_id)

    if vegetable is None:
        return jsonify({"errors": {"message": "Vegetable not found"}}), 404

    data = request.get_json(silent=True)

    errors = validate_data(data)

    if errors:
        return jsonify(errors), 400

    updated_vegetable = update_item(vegetable, data)

    return jsonify(updated_vegetable), 200


@api_vegetables_bp.patch("/<int:vegetable_id>")
def patch_vegetable(vegetable_id):

    vegetable = find_item_by_id(VEGETABLES, vegetable_id)

    if vegetable is None:
        return jsonify({"errors": {"message": "Vegetable not found"}}), 404

    data = request.get_json(silent=True)

    errors = validate_patch_data(data)

    if errors:
        return jsonify(errors), 400

    updated_vegetable = patch_item(vegetable, data)

    return jsonify(updated_vegetable), 200


@api_vegetables_bp.delete("/<int:vegetable_id>")
def delete_vegetable(vegetable_id):

    vegetable = delete_item(VEGETABLES, vegetable_id)

    if vegetable is None:
        return jsonify({"errors": {"message": "Vegetable not found"}}), 404

    return jsonify({"messages": {"message": "Successfully deleted"}}), 200
