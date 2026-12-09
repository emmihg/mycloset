
// ==============================
// 1. LẤY DỮ LIỆU TỦ ĐỒ
// ==============================

const wardrobe = JSON.parse(
    localStorage.getItem("myClosetClothes") || "[]"
);

let outfits = JSON.parse(
    localStorage.getItem("myClosetOutfits") || "[]"
);

const canvas = document.getElementById("outfitCanvas");

let selectedItem = null;
let editingOutfitId = null;

// ==============================
// 2. HIỂN THỊ TỦ ĐỒ
// ==============================

function displayWardrobe() {

    const container = document.getElementById("studioWardrobe");

    const category = document.getElementById("studioFilter").value;

    const search = (
    document.getElementById("studioSearch")?.value || ""
).trim().toLowerCase();

    container.innerHTML = "";

    const filtered = wardrobe.filter(function (item) {

        const matchCategory =
            category === "Tất cả" ||
            item.category === category;

        const matchSearch =
            item.name.toLowerCase().includes(search);

        return matchCategory && matchSearch;
});

    if (filtered.length === 0) {

        container.textContent = "Chưa có trang phục phù hợp.";

        return;
    }

    filtered.forEach(function (item) {

        const card = document.createElement("div");

        card.className = "studio-item";

        const img = document.createElement("img");

        img.src = item.image;
        img.alt = item.name;
        img.draggable = false;

        const name = document.createElement("p");

        name.textContent = item.name;

        card.append(img, name);

        card.draggable = true;

        card.addEventListener("dragstart", function (event) {

            event.dataTransfer.setData("text/plain", item.id);
        });

        card.addEventListener("click", function () {

            addToCanvas(item, 30, 30);
        });

        container.appendChild(card);
    });
}

document.getElementById("studioFilter")
    .addEventListener("change", displayWardrobe);

// ==============================
// 3. THÊM TRANG PHỤC VÀO BẢNG
// ==============================

function addToCanvas(item, x, y) {

    const img = document.createElement("img");

    img.src = item.image;
    img.alt = item.name;

    img.className = "canvas-item";

    img.style.left = Math.max(0, x) + "px";
    img.style.top = Math.max(0, y) + "px";
    img.style.width = "150px";

    img.dataset.rotation = "0";

    img.draggable = false;

    canvas.appendChild(img);

    document.getElementById("canvasHint")
        .style.display = "none";

    makeMovable(img);

    selectItem(img);

    return img;
}


// ==============================
// 4. KÉO THẢ TỪ TỦ ĐỒ
// ==============================

canvas.addEventListener("dragover", function (event) {

    event.preventDefault();
});

canvas.addEventListener("drop", function (event) {

    event.preventDefault();

    const id = event.dataTransfer.getData("text/plain");

    const item = wardrobe.find(function (clothing) {

        return String(clothing.id) === id;
    });

    if (!item) return;

    const rect = canvas.getBoundingClientRect();

    const x = event.clientX - rect.left - 75;
    const y = event.clientY - rect.top - 50;

    addToCanvas(item, x, y);
});


// ==============================
// 5. CHỌN MÓN ĐỒ
// ==============================

function selectItem(item) {

    document.querySelectorAll(".canvas-item")
        .forEach(function (img) {

            img.classList.remove("selected");
        });

    selectedItem = item;

    item.classList.add("selected");
}


// ==============================
// 6. DI CHUYỂN MÓN ĐỒ
// ==============================

function makeMovable(item) {

    let moving = false;

    let startX;
    let startY;
    let startLeft;
    let startTop;

    item.addEventListener("pointerdown", function (event) {

        if (event.button !== 0) return;

        event.preventDefault();

        selectItem(item);

        moving = true;

        startX = event.clientX;
        startY = event.clientY;

        startLeft = item.offsetLeft;
        startTop = item.offsetTop;

        item.setPointerCapture(event.pointerId);
    });

    item.addEventListener("pointermove", function (event) {

        if (!moving) return;

        const x = startLeft + event.clientX - startX;
        const y = startTop + event.clientY - startY;

        const maxX = Math.max(0,
            canvas.clientWidth - item.offsetWidth);

        const maxY = Math.max(0,
            canvas.clientHeight - item.offsetHeight);

        item.style.left =
            Math.max(0, Math.min(x, maxX)) + "px";

        item.style.top =
            Math.max(0, Math.min(y, maxY)) + "px";
    });

    item.addEventListener("pointerup", function () {

        moving = false;
    });

    item.addEventListener("pointercancel", function () {

        moving = false;
    });
}

// ==============================
// 7. THAY ĐỔI KÍCH THƯỚC
// ==============================

function resizeItem(amount) {

    if (!selectedItem) {

        alert("Bạn hãy chọn một món đồ trước!");

        return;
    }

    const width = selectedItem.offsetWidth + amount;

    const newWidth = Math.max(
        50,
        Math.min(width, canvas.clientWidth)
    );

    selectedItem.style.width = newWidth + "px";
}


// ==============================
// 8. XOAY TRANG PHỤC
// ==============================

function rotateItem() {

    if (!selectedItem) {

        alert("Bạn hãy chọn một món đồ trước!");

        return;
    }

    let rotation = Number(selectedItem.dataset.rotation);

    rotation += 15;

    selectedItem.dataset.rotation = rotation;

    selectedItem.style.transform =
        "rotate(" + rotation + "deg)";
}


// ==============================
// 9. XÓA MÓN ĐỒ KHỎI BẢNG
// ==============================

function removeItem() {

    if (!selectedItem) return;

    selectedItem.remove();

    selectedItem = null;

    updateCanvasHint();
}


// ==============================
// 10. LÀM MỚI BẢNG PHỐI
// ==============================

function clearCanvas() {

    canvas.querySelectorAll(".canvas-item")
        .forEach(function (item) {

            item.remove();
        });

    selectedItem = null;

    updateCanvasHint();
}

function updateCanvasHint() {

    const empty =
        canvas.querySelectorAll(".canvas-item").length === 0;

    document.getElementById("canvasHint")
        .style.display = empty ? "block" : "none";
}


// ==============================
// LƯU VÀ CHỈNH SỬA OUTFIT
// ==============================

function saveOutfit() {

    const name = document.getElementById("outfitName").value.trim();

    const images = canvas.querySelectorAll(".canvas-item");

    if (!name || images.length === 0) {

        alert("Hãy phối đồ và đặt tên outfit trước nhé!");

        return;
    }

    const outfitItems = [];

    images.forEach(function (img) {

        outfitItems.push({

            image: img.src,

            x: img.offsetLeft / canvas.clientWidth,

            y: img.offsetTop / canvas.clientHeight,

            width: img.offsetWidth / canvas.clientWidth,

            rotation: Number(img.dataset.rotation || 0)
        });
    });

    const oldOutfits = [...outfits];

    const isEditing = editingOutfitId !== null;

    const outfit = {

        id: isEditing ? editingOutfitId : Date.now(),

        name: name,

        items: outfitItems
    };

    if (isEditing) {

        const index = outfits.findIndex(function (item) {

            return item.id === editingOutfitId;
        });

        if (index === -1) {

            alert("Outfit này không còn tồn tại!");

            return;
        }

        outfits[index] = outfit;

    } else {

        outfits.push(outfit);
    }

    if (!saveOutfitData()) {

        outfits.splice(0, outfits.length, ...oldOutfits);

        return;
    }

    editingOutfitId = outfit.id;

    updateSaveButton();

    displaySavedOutfits();

    alert(
        isEditing
            ? "Đã cập nhật outfit thành công!"
            : "Đã lưu outfit thành công!"
    );
}


// ==============================
// LÀM MỚI BẢNG PHỐI
// ==============================

function clearCanvas() {

    canvas.querySelectorAll(".canvas-item")
        .forEach(function (item) {

            item.remove();
        });

    selectedItem = null;

    editingOutfitId = null;

    document.getElementById("outfitName").value = "";

    updateCanvasHint();

    updateSaveButton();
}


// ==============================
// MỞ LẠI OUTFIT ĐÃ LƯU
// ==============================

function loadOutfit(outfit) {

    clearCanvas();

    editingOutfitId = outfit.id;

    outfit.items.forEach(function (item) {

        const img = addToCanvas(

            {
                image: item.image,
                name: outfit.name
            },

            item.x * canvas.clientWidth,

            item.y * canvas.clientHeight
        );

        img.style.width =
            item.width * canvas.clientWidth + "px";

        img.dataset.rotation = item.rotation || 0;

        img.style.transform =
            "rotate(" + (item.rotation || 0) + "deg)";
    });

    document.getElementById("outfitName").value =
        outfit.name;

    updateSaveButton();

    canvas.scrollIntoView({ behavior: "smooth" });
}


// ==============================
// CẬP NHẬT NỘI DUNG NÚT LƯU
// ==============================

function updateSaveButton() {

    const button =
        document.getElementById("saveOutfitButton");

    if (!button) return;

    button.textContent =
        editingOutfitId === null
            ? "♡ Lưu outfit"
            : "♡ Lưu thay đổi";
}


function saveOutfitData() {

    try {

        localStorage.setItem(
            "myClosetOutfits",
            JSON.stringify(outfits)
        );

        return true;

    } catch (error) {

        alert("Không thể lưu outfit. Bộ nhớ có thể đã đầy!");

        return false;
    }
}


// ==============================
// 12. HIỂN THỊ OUTFIT ĐÃ LƯU
// ==============================

function displaySavedOutfits() {

    const container = document.getElementById("savedOutfits");

    container.innerHTML = "";

    if (outfits.length === 0) {

        container.textContent = "Bạn chưa lưu bộ phối đồ nào.";

        return;
    }

    outfits.forEach(function (outfit) {

        const card = document.createElement("div");

        card.className = "saved-card";

        const preview = document.createElement("div");

        preview.className = "saved-preview";

        outfit.items.forEach(function (item) {

            const img = document.createElement("img");

            img.src = item.image;

            img.style.left = item.x * 100 + "%";

            img.style.top = item.y * 100 + "%";

            img.style.width = item.width * 100 + "%";

            img.style.transform =
                "rotate(" + item.rotation + "deg)";

            preview.appendChild(img);
        });

        const title = document.createElement("h3");

        title.textContent = outfit.name;

        const editButton = document.createElement("button");

      editButton.textContent = "Chỉnh sửa";

        editButton.onclick = function () {

            loadOutfit(outfit);
        };

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Xóa";

        deleteButton.onclick = function () {

            deleteOutfit(outfit.id);
        };

       const actions = document.createElement("div");

actions.className = "saved-actions";

actions.style.cssText = `
    display: flex !important;
    flex-direction: row !important;
    flex-wrap: nowrap !important;
    justify-content: center;
    align-items: center;
    gap: 10px;
    width: 100%;
`;

editButton.style.cssText = `
    width: auto !important;
    margin: 0 !important;
    padding: 10px 15px;
    white-space: nowrap;
`;

deleteButton.style.cssText = `
    width: auto !important;
    margin: 0 !important;
    padding: 10px 15px;
    white-space: nowrap;
`;

actions.append(editButton, deleteButton);

card.append(preview, title, actions);

        container.appendChild(card);
    });
}


// ==============================
// 13. MỞ LẠI OUTFIT
// ==============================

function loadOutfit(outfit) {

    clearCanvas();

    outfit.items.forEach(function (item) {

        const img = addToCanvas(

            { image: item.image, name: outfit.name },

            item.x * canvas.clientWidth,

            item.y * canvas.clientHeight
        );

        img.style.width =
            item.width * canvas.clientWidth + "px";

        img.dataset.rotation = item.rotation;

        img.style.transform =
            "rotate(" + item.rotation + "deg)";
    });

    document.getElementById("outfitName").value =
        outfit.name;

    canvas.scrollIntoView({ behavior: "smooth" });
}


// ==============================
// 14. XÓA OUTFIT
// ==============================

function deleteOutfit(id) {

    if (!confirm("Bạn có muốn xóa outfit này không?")) return;

    const oldOutfits = outfits;

    outfits = outfits.filter(function (outfit) {

        return outfit.id !== id;
    });

    if (!saveOutfitData()) {

        outfits = oldOutfits;

        return;
    }

    displaySavedOutfits();
}


// ==============================
// 15. KHỞI ĐỘNG STUDIO
// ==============================

displayWardrobe();

displaySavedOutfits();

document.getElementById("studioSearch")
    ?.addEventListener("input", displayWardrobe);

function loadOutfit(outfit) {

    clearCanvas();

    editingOutfitId = outfit.id;

    outfit.items.forEach(function (item) {

        const img = addToCanvas(

            {
                image: item.image,
                name: outfit.name
            },

            item.x * canvas.clientWidth,

            item.y * canvas.clientHeight
        );

        img.style.width =
            item.width * canvas.clientWidth + "px";

        img.dataset.rotation = item.rotation || 0;

        img.style.transform =
            "rotate(" + (item.rotation || 0) + "deg)";
    });

    document.getElementById("outfitName").value =
    outfit.name;

editingOutfitId = outfit.id;

document.getElementById("saveOutfitButton").textContent =
    "♡ Lưu thay đổi";

canvas.scrollIntoView({ behavior: "smooth" });
}