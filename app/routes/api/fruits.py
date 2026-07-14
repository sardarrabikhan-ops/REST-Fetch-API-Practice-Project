from app.routes.api.data import FRUITS, NEW_CREATION_FRUITS
from app.utils import (
    find_item_by_id,
    update_item,
    validate_data,
    delete_item,
    validate_count,
    filter_items,
    patch_item,
    validate_patch_data,
)
from flask import Blueprint, jsonify, request

api_fruits_bp = Blueprint("api_fruits", __name__, url_prefix="/fruits")


@api_fruits_bp.get("/")
def get_all_fruits():

    name = request.args.get("name")
    taste = request.args.get("taste")
    location = request.args.get("location")

    data = filter_items(FRUITS, name, taste, location)
    return jsonify(data), 200


@api_fruits_bp.get("/templates/<int:count>")
def get_new_fruit(count):

    errors = validate_count(count, NEW_CREATION_FRUITS)

    if errors:
        return jsonify(errors), 400

    return (
        jsonify(
            {
                "name": NEW_CREATION_FRUITS[count]["name"],
                "taste": NEW_CREATION_FRUITS[count]["taste"],
                "location": NEW_CREATION_FRUITS[count]["location"],
            }
        ),
        200,
    )


@api_fruits_bp.get("/<int:fruit_id>")
def get_fruit(fruit_id):

    fruit = find_item_by_id(FRUITS, fruit_id)

    if fruit:
        return jsonify(fruit), 200
    return jsonify({"errors": {"message": "Fruit not found"}}), 404


@api_fruits_bp.post("/")
def create_fruit():

    data = request.get_json(silent=True)

    errors = validate_data(data)

    if errors:
        return jsonify(errors), 400

    new_fruit = {
        "id": max(fruit["id"] for fruit in FRUITS) + 1,
        "name": data["name"],
        "taste": data["taste"],
        "location": data["location"],
    }

    FRUITS.append(new_fruit)

    return jsonify(new_fruit), 201


@api_fruits_bp.put("/<int:fruit_id>")
def replace_fruit(fruit_id):

    fruit = find_item_by_id(FRUITS, fruit_id)

    if fruit is None:
        return jsonify({"errors": {"message": "Fruit not found"}}), 404

    data = request.get_json(silent=True)

    errors = validate_data(data)

    if errors:
        return jsonify(errors), 400

    updated_fruit = update_item(fruit, data)

    return jsonify(updated_fruit), 200


@api_fruits_bp.patch("/<int:fruit_id>")
def patch_fruit(fruit_id):

    fruit = find_item_by_id(FRUITS, fruit_id)

    if fruit is None:
        return jsonify({"errors": {"message": "Fruit not found"}}), 404

    data = request.get_json(silent=True)

    errors = validate_patch_data(data)

    if errors:
        return jsonify(errors), 400

    updated_fruit = patch_item(fruit, data)

    return jsonify(updated_fruit), 200


@api_fruits_bp.delete("/<int:fruit_id>")
def delete_fruit(fruit_id):

    fruit = delete_item(FRUITS, fruit_id)

    if fruit is None:
        return jsonify({"errors": {"message": "Fruit not found"}}), 404

    return jsonify({"messages": {"message": "Successfully deleted"}}), 200
