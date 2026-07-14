def find_item_by_id(items, item_id):

    for item in items:
        if item["id"] == item_id:
            return item

    return None


def filter_items(items, name=None, taste=None, location=None):

    result = items

    if name:
        result = [item for item in result if name.lower() in item["name"].lower()]

    if taste:
        result = [item for item in result if taste.lower() in item["taste"].lower()]

    if location:
        result = [
            item for item in result if location.lower() in item["location"].lower()
        ]

    return result


def update_item(item, data):

    item["name"] = data["name"]
    item["taste"] = data["taste"]
    item["location"] = data["location"]

    return item


def patch_item(item, data):

    for key in ("name", "taste", "location"):
        if key in data:
            item[key] = data[key]

    return item


def delete_item(items, item_id):

    for item in items:
        if item["id"] == item_id:
            items.remove(item)
            return item

    return None
