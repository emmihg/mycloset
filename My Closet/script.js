
// Danh sách quần áo

let clothes = JSON.parse(
    localStorage.getItem("myClosetClothes") || "[]"
);
let currentCategory = "Tất cả";
let uploadedImage = "";
let editingId = null;

function saveClothes() {
    try {
        localStorage.setItem(
            "myClosetClothes",
            JSON.stringify(clothes)
        );
        return true;
    } catch (error) {
        alert("Không thể lưu. Bộ nhớ có thể đã đầy!");
        return false;
    }
}
// Mở hộp thoại thêm món đồ

function openForm() {

    editingId = null;
    uploadedImage = "";

    document.getElementById("formTitle").textContent =
        "Thêm món đồ mới";

    document.getElementById("saveClothesButton").textContent =
        "Lưu vào tủ đồ";

    document.getElementById("clothesName").value = "";

    document.getElementById("clothesCategory").selectedIndex = 0;

    document.getElementById("clothesImage").value = "";

    document.getElementById("imagePreview").style.display = "none";

    document.getElementById("processingStatus").textContent = "";

    document.getElementById("uploadModal").style.display = "flex";
}


// Đóng hộp thoại

function closeForm() {
    document.getElementById("uploadModal").style.display = "none";
}


// Xem trước ảnh vừa tải lên



// ==============================
// TẢI ẢNH VÀ TỰ ĐỘNG TÁCH NỀN
// ==============================

const imageInput = document.getElementById("clothesImage");

let imageRequest = 0;

if (imageInput) {

    imageInput.addEventListener("change", async function () {

        const request = ++imageRequest;

        const file = this.files[0];

        uploadedImage = "";

        const preview = document.getElementById("imagePreview");

        const status = document.getElementById("processingStatus");

        preview.style.display = "none";
        status.textContent = "";

        if (!file) return;

        status.textContent = "Đang chuẩn bị ảnh...";

        let imageBlob = file;
        let removed = false;

        try {

           status.textContent = "Đang tải mô hình AI...";

             const removeBackground = await window.backgroundRemovalReady;

            status.textContent = "đang tách nền ảnh...";

             const bitmap = await createImageBitmap(file);

const tempCanvas = document.createElement("canvas");

tempCanvas.width = bitmap.width;
tempCanvas.height = bitmap.height;

const tempCtx = tempCanvas.getContext("2d");

tempCtx.drawImage(bitmap, 0, 0);

const pngBlob = await new Promise((resolve, reject) => {
    tempCanvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error("Không thể chuyển ảnh sang PNG"));
    }, "image/png");
});

imageBlob = await removeBackground(pngBlob);

            removed = true;

        } catch (error) {

            console.error("Lỗi tách nền:", error);
            alert("Lỗi tách nền: " + error.message);

            imageBlob = file;
        }

        try {

            const result = await compressImage(imageBlob);

            if (request !== imageRequest) return;

            uploadedImage = result;

            preview.src = uploadedImage;
            preview.style.display = "block";

            status.textContent = removed
                ? "✓ Tách nền thành công!"
                : "Không thể tách nền. Đang sử dụng ảnh gốc.";

        } catch (error) {

            if (request !== imageRequest) return;

            status.textContent = "Không thể đọc ảnh.";
        }
    });
}


// ==============================
// NÉN ẢNH VÀ GIỮ NỀN TRONG SUỐT
// ==============================

function compressImage(blob) {

    return new Promise(function (resolve, reject) {

        const img = new Image();

        const url = URL.createObjectURL(blob);

        img.onload = function () {

            try {

                const canvas = document.createElement("canvas");

                const maxSize = 600;

                const ratio = Math.min(
                    maxSize / img.width,
                    maxSize / img.height,
                    1
                );

                canvas.width = Math.max(
                    1, Math.round(img.width * ratio)
                );

                canvas.height = Math.max(
                    1, Math.round(img.height * ratio)
                );

                const ctx = canvas.getContext("2d");

                ctx.drawImage(
                    img, 0, 0,
                    canvas.width,
                    canvas.height
                );

                resolve(
                    canvas.toDataURL("image/webp", 0.85)
                );

            } catch (error) {

                reject(error);

            } finally {

                URL.revokeObjectURL(url);
            }
        };

        img.onerror = function () {

            URL.revokeObjectURL(url);

            reject(new Error("Không thể đọc ảnh"));
        };

        img.src = url;
    });
}




function addClothes() {

    const name = document.getElementById("clothesName").value.trim();

    const category = document.getElementById("clothesCategory").value;

    if (!uploadedImage || !name) {

        alert("Bạn hãy chọn ảnh và nhập tên món đồ nhé!");

        return;
    }

    const oldClothes = [...clothes];

    const item = {

        id: editingId === null ? Date.now() : editingId,

        image: uploadedImage,

        name: name,

        category: category
    };

    if (editingId === null) {

        // Thêm món đồ mới

        clothes.push(item);

    } else {

        // Cập nhật món đồ cũ

        clothes = clothes.map(function (clothing) {

            return clothing.id === editingId
                ? item
                : clothing;
        });
    }

    if (!saveClothes()) {

        clothes = oldClothes;

        return;
    }

    displayClothes();

    closeForm();

    editingId = null;

    uploadedImage = "";

    document.getElementById("clothesName").value = "";

    document.getElementById("clothesImage").value = "";

    document.getElementById("imagePreview").style.display = "none";

    document.getElementById("processingStatus").textContent = "";
}



// Hiển thị danh sách quần áo

function displayClothes() {

    const grid = document.getElementById("clothesGrid");

    if (!grid) return;
document.getElementById("clothesCount").textContent =
    clothes.length + " món đồ trong tủ";
    grid.innerHTML = "";

    const search = document.getElementById("searchInput").value.toLowerCase();

    const filtered = clothes.filter(function (item) {

        const matchCategory =
            currentCategory === "Tất cả" ||
            item.category === currentCategory;

       const matchSearch =
    item.name.toLowerCase().includes(search);

        return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {

        grid.innerHTML = `
            <p class="empty-message">
                Chưa có món đồ phù hợp.
                Hãy thêm trang phục vào tủ đồ nhé!
            </p>
        `;

        return;
    }

    filtered.forEach(function (item) {

        const card = document.createElement("div");
        card.className = "clothes-card";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;

        const title = document.createElement("h3");
        title.textContent = item.name;

        const details = document.createElement("p");
      details.textContent = item.category;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Xóa";

        deleteButton.onclick = function () {
    deleteClothes(item.id);
};

      const editButton = document.createElement("button");

editButton.className = "edit-btn";

editButton.textContent = "Sửa";

editButton.onclick = function () {
    editClothes(item.id);
};

const actions = document.createElement("div");

actions.className = "card-actions";

actions.append(editButton, deleteButton);

card.append(image, title, details, actions);
        grid.appendChild(card);
    });
}


// Lọc theo loại trang phục

function filterClothes(category) {

    currentCategory = category;

    displayClothes();
}


// Xóa món đồ

function deleteClothes(id) {

    if (!confirm("Bạn có muốn xóa món đồ này không?")) return;

    const oldClothes = clothes;

    clothes = clothes.filter(function (item) {
        return item.id !== id;
    });

    if (!saveClothes()) {
        clothes = oldClothes;
        return;
    }

    displayClothes();
}


// Hiển thị tủ đồ khi mở trang

displayClothes();


// ==============================
// DÁN ẢNH TRỰC TIẾP BẰNG CTRL + V
// ==============================

document.addEventListener("paste", function (event) {

    const modal = document.getElementById("uploadModal");

    // Chỉ hoạt động khi đang mở hộp thoại thêm đồ

    if (!modal || getComputedStyle(modal).display === "none") {
        return;
    }

    const items = event.clipboardData?.items;

    if (!items) return;

    for (const item of items) {

        if (item.type.startsWith("image/")) {

            const file = item.getAsFile();

            if (!file) continue;

            event.preventDefault();

            const input = document.getElementById("clothesImage");

            const transfer = new DataTransfer();

            transfer.items.add(file);

            input.files = transfer.files;

            // Kích hoạt chức năng xử lý ảnh có sẵn

            input.dispatchEvent(
                new Event("change", { bubbles: true })
            );

            break;
        }
    }
});


// Bấm vào khu vực dán ảnh

const pasteArea = document.getElementById("pasteArea");

if (pasteArea) {

    pasteArea.addEventListener("click", function () {

        pasteArea.focus();
    });
}

// ==============================
// CHỈNH SỬA MÓN ĐỒ
// ==============================

function editClothes(id) {

    const item = clothes.find(function (clothing) {
        return clothing.id === id;
    });

    if (!item) return;

    openForm();

    editingId = id;

    uploadedImage = item.image;

    document.getElementById("formTitle").textContent =
        "Chỉnh sửa món đồ";

    document.getElementById("saveClothesButton").textContent =
        "Lưu thay đổi";

    document.getElementById("clothesName").value =
        item.name;

    document.getElementById("clothesCategory").value =
        item.category;

    const preview = document.getElementById("imagePreview");

    preview.src = item.image;

    preview.style.display = "block";
}
