def validate_data(data):

    if data is None:
        return {"errors": {"message": "Request body must contain JSON"}}

    validation_errors = {}

    name = (data.get("name") or "").strip()
    taste = (data.get("taste") or "").strip()
    location = (data.get("location") or "").strip()

    if not name:
        validation_errors["name"] = "Name is required"

    if not taste:
        validation_errors["taste"] = "Taste is required"

    if not location:
        validation_errors["location"] = "Location is required"

    if validation_errors:
        return {"errors": validation_errors}

    return None


def validate_patch_data(data):

    if data is None:
        return {"errors": {"message": "Request body must contain JSON"}}

    validation_errors = {}

    if "name" in data and not data["name"].strip():
        validation_errors["name"] = "Name is required"

    if "taste" in data and not data["taste"].strip():
        validation_errors["taste"] = "Taste is required"

    if "location" in data and not data["location"].strip():
        validation_errors["location"] = "Location is required"

    if validation_errors:
        return {"errors": validation_errors}

    return None


def validate_count(count, items):

    validation_errors = {}

    if count < 0:
        validation_errors["negative_count"] = "The count cannot be less than 0"

    if count >= len(items):
        validation_errors["greater_count"] = "You cannot get more items"

    if validation_errors:
        return {"errors": validation_errors}

    return None
