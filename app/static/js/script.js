let fruits = [];
let vegetables = [];

let currentRow = null;
let currentEditButton = null;

let nextFruitTemplate = 0;
let nextVegetableTemplate = 0;

const HTTP_METHOD = {
    GET: "GET",
    POST: "POST",
    PUT: "PUT",
    PATCH: "PATCH",
    DELETE: "DELETE"
}

const fruitsPath = "/api/fruits";
const vegetablesPath = "/api/vegetables";

const fruitsBody = document.querySelector(".fruitsBody");
const vegetablesBody = document.querySelector(".vegetablesBody");

const messageContainer = document.querySelector(".messageContainer");

const showMessage = (messages, showCancel = false, error = true) => {

    let containerItems = "";

    let i = 0;
    for (let message of messages) {
        if (i < messages.length - 2) {
            containerItems += `<p>${message}, </p>`;
            i++;
            continue;
        }
        else if (i === messages.length - 2) {
            containerItems += `<p>${message} and </p>`;
            i++;
            continue;
        };

        containerItems += `<p>${message}.</p>`

        if (showCancel) {
            containerItems += `
                <div>
                    <button id="closeError" class="button">OK</button>
                    <button id="cancelEdit" class="button">Cancel</button>
                </div>`
        }

        else {
            containerItems += `<button id="closeError" class="button">OK</button>`;
        };
    };

    messageContainer.innerHTML = containerItems;
    messageContainer.classList.add("active");

    if (error) {
        messageContainer.style.color = "red";
    }
    else {
        messageContainer.style.color = "green";
    };
};

const putDataIntoRow = (row, name, taste, location, id = null) => {

    if (id !== null) {
        row.cells[0].textContent = id
    };

    row.cells[1].innerHTML = name;
    row.cells[2].innerHTML = taste;
    row.cells[3].innerHTML = location;
};

const apiFetch = async (url, method = HTTP_METHOD.GET, body = null, showCancel = false) => {

    try {

        const options = {
            method,
            headers: {
                "Content-Type": "application/json"
            }
        };

        if (method !== HTTP_METHOD.GET && body) {
            options.body = JSON.stringify(body);
        };

        const response = await fetch(url, options);

        const rawText = await response.text();
        const result = rawText ? JSON.parse(rawText) : null;

        if (!response.ok) {

            showMessage(Object.values(result.errors), showCancel);
            return null;
        }
        else if (result.messages) {
            showMessage(Object.values(result.messages), false, false);
        };

        return result;
    }

    catch (error) {
        throw error;
    };
};


const renderTableData = (tableData, tableBody) => {
    if (!tableBody || !tableData) return;

    const rows = tableData.map(obj =>
        `
        <tr>
            <td>${obj.id}</td>
            <td>${obj.name}</td>
            <td>${obj.taste}</td>
            <td>${obj.location}</td>
            <td class="actions">
                <button class="button editBtn" data-mode="edit">Edit</button>
                <button class="button deleteBtn">Delete</button>
            </td>
        </tr>
    `).join("");

    tableBody.innerHTML = rows;
};

const search = (path, name = null, taste = null, location = null) => {

    const params = new URLSearchParams();

    if (name) {
        params.append("name", name)
    };

    if (taste) {
        params.append("taste", taste)
    };

    if (location) {
        params.append("location", location)
    };

    return apiFetch(`${path}?${params.toString()}`)
};

const showSearchResults = (resultBox, filteredData) => {
    resultBox.innerHTML =
        `<i>${filteredData.length || "No"} ${filteredData.length === 1 ?
            "result" : "results"}</i>`;
};

const searchItems = async (targetInput) => {
    const isFruit = targetInput.closest(".tableContainer").dataset.tableId === "fruitsContainer";

    const parentElement = targetInput.parentElement;

    const name = parentElement.querySelector(".nameInput").value.trim();
    const taste = parentElement.querySelector(".tasteInput").value.trim();
    const location = parentElement.querySelector(".locationInput").value.trim();

    const filteredData = await search(
        isFruit ? fruitsPath : vegetablesPath,
        name,
        taste,
        location
    );

    if (!filteredData) return;

    const resultBox = targetInput.parentElement.querySelector(".results");

    showSearchResults(resultBox, filteredData);

    renderTableData(
        filteredData,
        isFruit ? fruitsBody : vegetablesBody
    );
};

const createNewItem = async (button) => {
    const isFruit = button.id === "createFruitBtn";
    const path = isFruit ? fruitsPath : vegetablesPath;
    const nextTemplate = isFruit ? nextFruitTemplate : nextVegetableTemplate;

    const itemToCreate = await apiFetch(`${path}/templates/${nextTemplate}`);

    if (!itemToCreate) return;

    const newItem = await apiFetch(path, HTTP_METHOD.POST, {
        name: itemToCreate.name,
        taste: itemToCreate.taste,
        location: itemToCreate.location
    });

    if (newItem) {

        if (isFruit) {

            fruits.push(newItem);
            nextFruitTemplate++;
            localStorage.setItem("nextFruitTemplate", nextFruitTemplate);
            renderTableData(fruits, fruitsBody);
        } else {

            vegetables.push(newItem);
            nextVegetableTemplate++;
            localStorage.setItem("nextVegetableTemplate", nextVegetableTemplate);
            renderTableData(vegetables, vegetablesBody);
        };
    };
};

const toggleDeleteButtons = (disabled) => {
    const deleteButtons = document.querySelectorAll(".deleteBtn");

    deleteButtons.forEach(button => {
        button.disabled = disabled;
    });
};

const toggleEditButtons = (currentButton, disabled) => {
    const editButtons = document.querySelectorAll(".editBtn");

    editButtons.forEach(button => {
        if (button !== currentButton) {
            button.disabled = disabled;
        };
    });
};

const editItem = (button, row) => {

    if (!row) return;

    currentRow = row;
    currentEditButton = button;

    toggleEditButtons(button, true);
    toggleDeleteButtons(true)

    const nameText = row.cells[1].innerText.trim();
    const tasteText = row.cells[2].innerText.trim();
    const locationText = row.cells[3].innerText.trim();

    currentRow.dataset.originalName = nameText;
    currentRow.dataset.originalTaste = tasteText;
    currentRow.dataset.originalLocation = locationText;

    putDataIntoRow(
        row,
        `<input type="text" placeholder="Name" value="${nameText}" class="editItemsInp">`,
        `<input type="text" placeholder="Taste" value="${tasteText}" class="editItemsInp">`,
        `<input type="text" placeholder="Location" value="${locationText}" class="editItemsInp">`
    );

    button.innerText = "Save";
    button.dataset.mode = "save";
};

const saveItem = async (button, row) => {

    if (!row) return;

    const idText = row.cells[0].innerText;
    const nameValue = row.cells[1].querySelector("input").value.trim();
    const tasteValue = row.cells[2].querySelector("input").value.trim();
    const locationValue = row.cells[3].querySelector("input").value.trim();

    const changedValues = {};

    if (nameValue !== currentRow.dataset.originalName) {
        changedValues["name"] = nameValue
    };

    if (tasteValue !== currentRow.dataset.originalTaste) {
        changedValues["taste"] = tasteValue
    };

    if (locationValue !== currentRow.dataset.originalLocation) {
        changedValues["location"] = locationValue
    };

    const isFruit = button.closest("tbody").classList.contains("fruitsBody");

    let updatedRow;

    const objLength = Object.keys(changedValues).length;

    if (objLength === 0) {
        cancelEditItem();
        return;
    }

    else if (objLength === 3) {

        updatedRow = await apiFetch(
            isFruit ? `${fruitsPath}/${idText}` : `${vegetablesPath}/${idText}`,
            HTTP_METHOD.PUT,
            changedValues,
            true
        );
    }

    else {

        updatedRow = await apiFetch(
            isFruit ? `${fruitsPath}/${idText}` : `${vegetablesPath}/${idText}`,
            HTTP_METHOD.PATCH,
            changedValues,
            true
        );
    };

    if (!updatedRow) return;

    toggleEditButtons(button, false);
    toggleDeleteButtons(false)

    putDataIntoRow(
        row,
        updatedRow.name,
        updatedRow.taste,
        updatedRow.location
    );

    const id = Number(idText);

    const item = fruits.find(fruit => fruit.id === id) || vegetables.find(vegetable => vegetable.id === id);

    if (item) {
        Object.assign(item, updatedRow);
    };

    button.innerText = "Edit";
    button.dataset.mode = "edit";

    currentRow = null;
    currentEditButton = null;
};


const cancelEditItem = () => {

    if (!currentRow || !currentEditButton) return;

    toggleEditButtons(currentEditButton, false);
    toggleDeleteButtons(false);

    putDataIntoRow(
        currentRow,
        currentRow.dataset.originalName,
        currentRow.dataset.originalTaste,
        currentRow.dataset.originalLocation
    );

    currentEditButton.innerText = "Edit";
    currentEditButton.dataset.mode = "edit";

    currentRow = null;
    currentEditButton = null;
};


const deleteItem = async (button, row) => {

    if (!row) return;

    const idText = row.cells[0].innerText;

    const isFruit = button.closest("tbody").classList.contains("fruitsBody");

    const deletedRow = await apiFetch(
        isFruit ? `${fruitsPath}/${idText}` : `${vegetablesPath}/${idText}`,
        HTTP_METHOD.DELETE
    );

    if (!deletedRow) return;

    row.remove();

    const id = Number(idText);

    if (isFruit) {
        fruits = fruits.filter(fruit => fruit.id !== id);
    } else {
        vegetables = vegetables.filter(vegetable => vegetable.id !== id);
    };

};

const initActions = () => {

    document.addEventListener("input", (event) => {

        const targetInput = event.target;

        if (targetInput.classList.contains("search")) {
            searchItems(targetInput);
        };
    });

    document.addEventListener("click", (event) => {

        const targetButton = event.target;

        if (targetButton.classList.contains("createBtn")) {
            createNewItem(targetButton);
        };

        const row = targetButton.closest("tr");

        if (targetButton.classList.contains("editBtn")) {

            if (targetButton.dataset.mode === "edit") {
                editItem(targetButton, row);
            } else {
                saveItem(targetButton, row);
            };
        };

        if (targetButton.classList.contains("deleteBtn")) {
            deleteItem(targetButton, row);
        };
    });

    messageContainer.addEventListener("click", (event) => {

        if (event.target.id === "closeError") {
            messageContainer.classList.remove("active");
        };

        if (event.target.id === "cancelEdit") {
            cancelEditItem();
            messageContainer.classList.remove("active");
        };
    });
};

(async () => {
    fruits = await apiFetch(fruitsPath);
    vegetables = await apiFetch(vegetablesPath);

    nextFruitTemplate = Number(localStorage.getItem("nextFruitTemplate")) || 0;
    nextVegetableTemplate = Number(localStorage.getItem("nextVegetableTemplate")) || 0;

    renderTableData(fruits, fruitsBody);
    renderTableData(vegetables, vegetablesBody);
    initActions();
})();