
const defaultProducts = [
    {name:"نمونه محصول آرایشی",cat:"آرایشی",price:450000,stock:10,discount:0,description:"توضیحات محصول را اینجا وارد کن."},
    {name:"نمونه محصول مراقبت پوست",cat:"مراقبت پوست",price:620000,stock:10,discount:0,description:"توضیحات محصول را اینجا وارد کن."},
    {name:"نمونه محصول مراقبت مو",cat:"مراقبت مو",price:380000,stock:10,discount:0,description:"توضیحات محصول را اینجا وارد کن."},
    {name:"نمونه محصول بهداشتی",cat:"بهداشتی",price:210000,stock:10,discount:0,description:"توضیحات محصول را اینجا وارد کن."},
    {name:"نمونه محصول مراقبت بدن",cat:"مراقبت بدن",price:330000,stock:10,discount:0,description:"توضیحات محصول را اینجا وارد کن."}
];

let products = [];
try {
    const saved = localStorage.getItem("eloraProducts");
    products = saved ? JSON.parse(saved) : defaultProducts;
    if (!Array.isArray(products)) products = defaultProducts;
} catch {
    products = defaultProducts;
}

products = products.map(p => ({
    ...p,
    stock: Number(p.stock ?? 10),
    discount: Number(p.discount ?? 0),
    description: p.description ?? ""
}));

let category = "همه";
let cart = [];
let editingIndex = null;

const toman = n =>
    new Intl.NumberFormat("fa-IR").format(n) + " تومان";

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function finalPrice(p) {
    return Math.round(p.price * (100 - p.discount) / 100);
}

function saveProducts() {
    try {
        localStorage.setItem("eloraProducts", JSON.stringify(products));
        return true;
    } catch {
        alert("فضای ذخیره‌سازی کافی نیست. عکس کوچک‌تری انتخاب کن.");
        return false;
    }
}

function render() {
    const oldSearch = document.getElementById("search");
    const newSearch = document.getElementById("product-search");

    const q = (
        newSearch?.value || oldSearch?.value || ""
    ).trim();

    const sort = document.getElementById("sort-products")?.value || "default";
    const stockFilter = document.getElementById("stock-filter")?.value || "all";

    let list = products.filter(p =>
        (category === "همه" || p.cat === category) &&
        p.name.includes(q)
    );

    if (stockFilter === "available") {
        list = list.filter(p => p.stock > 0);
    }

    if (stockFilter === "unavailable") {
        list = list.filter(p => p.stock <= 0);
    }

    if (sort === "cheap") {
        list.sort((a, b) => finalPrice(a) - finalPrice(b));
    }

    if (sort === "expensive") {
        list.sort((a, b) => finalPrice(b) - finalPrice(a));
    }

    if (sort === "discount") {
        list.sort((a, b) => b.discount - a.discount);
    }

    document.getElementById("products").innerHTML =
        list.length ? list.map(p => {
            const i = products.indexOf(p);
            const available = p.stock > 0;

            const picture = p.image &&
                p.image.startsWith("data:image/")
                ? `<img class="product-image" src="${p.image}" alt="${escapeHTML(p.name)}">`
                : `<div class="placeholder">ELORA</div>`;

            const priceHTML = p.discount > 0
                ? `<strong>
                    <span class="old-price">${toman(p.price)}</span>
                    <span class="new-price">${toman(finalPrice(p))}</span>
                   </strong>`
                : `<strong>${toman(p.price)}</strong>`;

            return `
                <article class="product">
                    ${p.discount > 0
                        ? `<span class="discount-label">${p.discount}٪ تخفیف</span>`
                        : ""}
                    ${picture}
                    <h3>${escapeHTML(p.name)}</h3>
                    <p>${escapeHTML(p.cat)}</p>
                    ${priceHTML}
                    <p class="stock-label ${available ? "" : "stock-empty"}">
                        ${available ? "موجودی: " + p.stock + " عدد" : "ناموجود"}
                    </p>
                    <button onclick="openDetails(${i})" class="details-button">
                        مشاهده جزئیات
                    </button>
                    <button onclick="addCart(${i})" ${available ? "" : "disabled"}>
                        ${available ? "افزودن به سبد" : "ناموجود"}
                    </button>
                </article>
            `;
        }).join("")
        : "<p>محصولی پیدا نشد.</p>";

    renderAdminProducts();
}

function setCategory(c, b) {
    category = c;

    document.querySelectorAll("nav button")
        .forEach(x => x.classList.remove("active"));

    b.classList.add("active");
    render();
}

function openDetails(i) {
    const p = products[i];
    if (!p) return;

    const picture = p.image && p.image.startsWith("data:image/")
        ? `<img src="${p.image}" alt="${escapeHTML(p.name)}">`
        : `<div class="placeholder">ELORA</div>`;

    document.getElementById("details-content").innerHTML = `
        ${picture}
        <h2>${escapeHTML(p.name)}</h2>
        <p>دسته‌بندی: ${escapeHTML(p.cat)}</p>
        <p>${escapeHTML(p.description || "توضیحاتی برای این محصول ثبت نشده است.")}</p>
        <strong>${toman(finalPrice(p))}</strong>
        ${p.discount > 0 ? `<p>${p.discount}٪ تخفیف</p>` : ""}
        <p>${p.stock > 0 ? "موجودی: " + p.stock + " عدد" : "این محصول ناموجود است."}</p>
        <button onclick="addCart(${i})" ${p.stock > 0 ? "" : "disabled"}>
            افزودن به سبد خرید
        </button>
    `;

    document.getElementById("product-details").hidden = false;
}

function closeDetails() {
    document.getElementById("product-details").hidden = true;
}

function addCart(i) {
    if (!products[i] || products[i].stock <= 0) {
        alert("این محصول موجود نیست.");
        return;
    }

    cart.push(products[i]);

    document.getElementById("cart-count").textContent =
        new Intl.NumberFormat("fa-IR").format(cart.length);

    showCart();
}

function toggleCart() {
    const e = document.getElementById("cart");
    e.hidden = !e.hidden;
    if (!e.hidden) showCart();
}

function showCart() {
    document.getElementById("cart-items").innerHTML =
        cart.map(p =>
            `<p>${escapeHTML(p.name)} — ${toman(finalPrice(p))}</p>`
        ).join("") || "<p>سبد خرید خالی است.</p>";

    document.getElementById("total").textContent =
        "جمع: " + toman(cart.reduce((s, p) => s + finalPrice(p), 0));
}

function login() {
    if (
        document.getElementById("username").value === "admin" &&
        document.getElementById("password").value === "elora-demo"
    ) {
        document.getElementById("admin-tools").hidden = false;
renderAdminProducts();
renderAdminOrders();
    } else {
        alert("اطلاعات ورود آزمایشی صحیح نیست.");
    }
}


function renderAdminProducts() {
    const area = document.getElementById("admin-product-list");
    if (!area) return;

    const search = (
        document.getElementById("admin-product-search")?.value || ""
    ).trim().toLowerCase();

    const selectedCategory =
        document.getElementById("admin-product-category")?.value || "";

    const filteredProducts = products
        .map((product, index) => ({ product, index }))
        .filter(({ product }) => {
            const matchesName = product.name
                .toLowerCase()
                .includes(search);

            const matchesCategory =
                !selectedCategory || product.cat === selectedCategory;

            return matchesName && matchesCategory;
        });

    area.innerHTML = filteredProducts.length
        ? `
            <p>تعداد محصولات: ${filteredProducts.length}</p>
            ${filteredProducts.map(({ product: p, index: i }) => `
                <div class="admin-product-row">
                    <strong>${escapeHTML(p.name)}</strong>

                    <p>دسته‌بندی: ${escapeHTML(p.cat)}</p>
                    <p>قیمت: ${toman(p.price)}</p>
                    <p>تخفیف: ${p.discount}%</p>
                    <p class="stock-label ${p.stock <= 0 ? "stock-empty" : ""}">
                        موجودی: ${p.stock}
                    </p>

                    <button
                        class="edit-button"
                        onclick="editProduct(${i})"
                    >ویرایش</button>

                    <button
                        class="delete-button"
                        onclick="deleteProduct(${i})"
                    >حذف</button>
                </div>
            `).join("")}
        `
        : "<p>محصولی با این مشخصات پیدا نشد.</p>";
}

function saveProduct() {
    const name = document.getElementById("pname").value.trim();
    const cat = document.getElementById("pcat").value;
    const price = Number(document.getElementById("pprice").value);
    const stockText = document.getElementById("pstock").value;
    const stock = Number(stockText);
    const discount = Number(document.getElementById("pdiscount").value || 0);
    const description = document.getElementById("pdescription").value.trim();
    const file = document.getElementById("pimage").files[0];

    if (!name || !cat || price <= 0 ||
        stockText === "" || !Number.isInteger(stock) || stock < 0 ||
        !Number.isFinite(discount) || discount < 0 || discount > 90) {
        alert("اطلاعات محصول را بررسی کن. تخفیف باید بین صفر تا ۹۰ باشد.");
        return;
    }

    if (file && !file.type.startsWith("image/")) {
        alert("لطفاً یک عکس معتبر انتخاب کن.");
        return;
    }

    function finishSaving(image) {
        const oldProduct = editingIndex !== null
            ? products[editingIndex]
            : null;

        const product = {
            name,
            cat,
            price,
            stock,
            discount,
            description,
            image: image || (oldProduct ? oldProduct.image : "")
        };

        if (editingIndex !== null) {
            products[editingIndex] = product;
        } else {
            products.push(product);
        }

        if (!saveProducts()) return;

        cancelEdit();
        render();
        alert("محصول ذخیره شد.");
    }

    if (file) {
        const reader = new FileReader();
        reader.onload = () => finishSaving(reader.result);
        reader.onerror = () => alert("خواندن عکس ناموفق بود.");
        reader.readAsDataURL(file);
    } else {
        finishSaving("");
    }
}

function editProduct(i) {
    const p = products[i];
    if (!p) return;

    editingIndex = i;

    document.getElementById("pname").value = p.name;
    document.getElementById("pcat").value = p.cat;
    document.getElementById("pprice").value = p.price;
    document.getElementById("pstock").value = p.stock;
    document.getElementById("pdiscount").value = p.discount;
    document.getElementById("pdescription").value = p.description || "";

    document.getElementById("form-title").textContent = "ویرایش محصول";
    document.getElementById("cancel-edit").hidden = false;

    document.getElementById("pname").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

function cancelEdit() {
    editingIndex = null;

    ["pname", "pcat", "pprice", "pstock",
     "pdiscount", "pdescription", "pimage"].forEach(id => {
        document.getElementById(id).value = "";
    });

    document.getElementById("form-title").textContent = "افزودن محصول جدید";
    document.getElementById("cancel-edit").hidden = true;
}

function deleteProduct(i) {
    if (!products[i]) return;
    if (!confirm("آیا از حذف این محصول مطمئنی؟")) return;

    const removed = products.splice(i, 1)[0];

    if (!saveProducts()) {
        products.splice(i, 0, removed);
        return;
    }

    if (editingIndex === i) {
        cancelEdit();
    } else if (editingIndex !== null && editingIndex > i) {
        editingIndex--;
    }

    render();
    alert("محصول حذف شد.");
}

render();

// ELORA - Cart & Demo Checkout

// افزودن محصول به سبد خرید
function addCart(i) {
    const p = products[i];

    if (!p || p.stock <= 0) {
        alert("این محصول موجود نیست.");
        return;
    }

    const existing = cart.find(item =>
        item.index === i && item.name === p.name
    );

    const quantity = existing ? existing.quantity : 0;

    if (quantity >= p.stock) {
        alert("بیشتر از موجودی محصول نمی‌توانی انتخاب کنی.");
        return;
    }

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            index: i,
            name: p.name,
            quantity: 1
        });
    }

    updateCartCount();
    showCart();
}

// به‌روزرسانی تعداد کنار آیکون سبد خرید
function updateCartCount() {
    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const badge = document.getElementById("cart-count");

    if (badge) {
        badge.textContent =
            new Intl.NumberFormat("fa-IR").format(count);
    }
}

// تغییر تعداد محصول در سبد خرید
function changeCartQty(i, change) {
    const item = cart[i];
    if (!item) return;

    const p = products[item.index];

    if (!p || p.name !== item.name) {
        alert("این محصول تغییر کرده یا حذف شده است. آن را از سبد خرید حذف کن.");
        return;
    }

    const newQty = item.quantity + change;

    if (newQty <= 0) {
        cart.splice(i, 1);
    } else if (newQty > p.stock) {
        alert("تعداد انتخاب‌شده بیشتر از موجودی است.");
        return;
    } else {
        item.quantity = newQty;
    }

    updateCartCount();
    showCart();
}

// حذف کامل یک محصول از سبد خرید
function removeCartItem(i) {
    cart.splice(i, 1);
    updateCartCount();
    showCart();
}

// نمایش سبد خرید
function showCart() {
    const area = document.getElementById("cart-items");

    let total = 0;

    area.innerHTML = cart.map((item, i) => {
        const p = products[item.index];

        if (!p || p.name !== item.name) {
            return `
                <div class="cart-item">
                    <p>این محصول تغییر کرده یا حذف شده است.</p>
                    <button onclick="removeCartItem(${i})">
                        حذف از سبد
                    </button>
                </div>
            `;
        }

        const price = finalPrice(p);
        const subtotal = price * item.quantity;
        total += subtotal;

        return `
            <div class="cart-item">
                <strong>${escapeHTML(p.name)}</strong>
                <p>${toman(price)} برای هر عدد</p>

                <div class="cart-quantity">
                    <button onclick="changeCartQty(${i}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeCartQty(${i}, 1)">+</button>
                </div>

                <p>جمع: ${toman(subtotal)}</p>

                <button onclick="removeCartItem(${i})">
                    حذف محصول
                </button>
            </div>
        `;
    }).join("") || "<p>سبد خرید خالی است.</p>";

    document.getElementById("total").textContent =
        "جمع کل: " + toman(total);

    const checkoutButton =
        document.getElementById("checkout-btn");

    if (checkoutButton) {
        checkoutButton.disabled = cart.length === 0;
    }
}

// رفتن به صفحه ثبت سفارش
function showCheckout() {
    if (cart.length === 0) {
        alert("سبد خرید خالی است.");
        return;
    }

    for (const item of cart) {
        const p = products[item.index];

        if (!p || p.name !== item.name ||
            item.quantity > p.stock) {
            alert("سبد خرید نیاز به بررسی دارد. لطفاً آن را اصلاح کن.");
            showCart();
            return;
        }
    }

    document.getElementById("cart").hidden = true;

    const total = cart.reduce((sum, item) => {
        return sum +
            finalPrice(products[item.index]) * item.quantity;
    }, 0);

    document.getElementById("checkout-content").innerHTML = `
        <form onsubmit="submitOrder(event)">
            <label for="customer-name">نام دلخواه برای سفارش</label>
            <input
                id="customer-name"
                type="text"
                maxlength="40"
                required
                placeholder="مثلاً مشتری آزمایشی"
            >

            <label for="order-note">توضیحات سفارش (اختیاری)</label>
            <textarea
                id="order-note"
                maxlength="200"
                placeholder="توضیحات آزمایشی..."
            ></textarea>

            <h3>مبلغ سفارش: ${toman(total)}</h3>

            <p class="cart-note">
                این یک آزمایش محلی است. اطلاعات واقعی شخصی وارد نکن.
                هیچ پرداخت یا ارسال واقعی انجام نمی‌شود.
            </p>

            <button type="submit">ثبت سفارش آزمایشی</button>
        </form>
    `;

    document.getElementById("checkout").hidden = false;
}

// بازگشت از صفحه ثبت سفارش
function hideCheckout() {
    document.getElementById("checkout").hidden = true;
    document.getElementById("cart").hidden = false;
    showCart();
}

// ثبت سفارش آزمایشی در مرورگر
function submitOrder(event) {
    event.preventDefault();

    const name = document
        .getElementById("customer-name").value.trim();

    const note = document
        .getElementById("order-note").value.trim();

    if (!name) {
        alert("لطفاً یک نام آزمایشی وارد کن.");
        return;
    }

    // بررسی دوباره موجودی
    for (const item of cart) {
        const p = products[item.index];

        if (!p || p.name !== item.name ||
            item.quantity > p.stock) {
            alert("موجودی یکی از محصولات کافی نیست.");
            return;
        }
    }

    let orders = [];

    try {
        orders = JSON.parse(
            localStorage.getItem("eloraOrders") || "[]"
        );

        if (!Array.isArray(orders)) orders = [];
    } catch {
        alert("خواندن سفارش‌های قبلی ممکن نیست.");
        return;
    }

    const total = cart.reduce((sum, item) => {
        return sum +
            finalPrice(products[item.index]) * item.quantity;
    }, 0);

    const orderCode = "EL" + Date.now().toString().slice(-8);

    const order = {
        code: orderCode,
        customer: name,
        note: note,
        items: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: finalPrice(products[item.index])
        })),
        total: total,
        date: new Date().toLocaleString("fa-IR"),
        status: "آزمایشی"
    };

    // کم کردن موجودی محصولات
    const previousStocks = products.map(p => p.stock);

    cart.forEach(item => {
        products[item.index].stock -= item.quantity;
    });

    // ذخیره سفارش و موجودی
    try {
        localStorage.setItem(
            "eloraOrders",
            JSON.stringify([...orders, order])
        );

        if (!saveProducts()) {
            products.forEach((p, i) => {
                p.stock = previousStocks[i];
            });

            localStorage.setItem(
                "eloraOrders",
                JSON.stringify(orders)
            );

            return;
        }
    } catch {
        products.forEach((p, i) => {
            p.stock = previousStocks[i];
        });

        alert("ذخیره سفارش ممکن نشد. فضای مرورگر را بررسی کن.");
        return;
    }

    // پاک کردن سبد خرید
    cart = [];
    updateCartCount();

    document.getElementById("checkout-content").innerHTML = `
        <div class="order-success">
            <h2>سفارش آزمایشی ثبت شد!</h2>
            <p>ممنون از انتخابت، ${escapeHTML(name)}</p>
            <p>کد پیگیری:</p>
            <strong>${orderCode}</strong>
            <p>مبلغ سفارش: ${toman(total)}</p>
            <p>وضعیت: آزمایشی</p>
            <p>این سفارش فقط در همین مرورگر ذخیره شده است.</p>
            <button onclick="finishCheckout()">
                بازگشت به فروشگاه
            </button>
        </div>
    `;

    render();
}

// پایان ثبت سفارش و بازگشت به فروشگاه
function finishCheckout() {
    document.getElementById("checkout").hidden = true;
    document.getElementById("cart").hidden = true;
    render();
}

// ================================
// ELORA - مدیریت سفارش‌های آزمایشی
// ================================

function renderAdminOrders() {
    const area = document.getElementById("admin-orders");
    if (!area) return;

    let orders = [];

    try {
        orders = JSON.parse(localStorage.getItem("eloraOrders")) || [];
    } catch (error) {
        area.innerHTML = "<p>خواندن سفارش‌ها با مشکل مواجه شد.</p>";
        return;
    }

    if (!orders.length) {
        area.innerHTML = "<p>هنوز سفارشی ثبت نشده است.</p>";
        return;
    }

    area.innerHTML = orders.map((order, index) => `
        <div class="admin-order-row">
            <h4>سفارش ${escapeHTML(order.code || "بدون کد")}</h4>

            <p>نام مشتری: ${escapeHTML(order.customer || "ثبت نشده")}</p>
            <p>تاریخ: ${escapeHTML(order.date || "ثبت نشده")}</p>
            <p>مبلغ: ${toman(Number(order.total) || 0)}</p>

            <label>وضعیت سفارش:</label>
            <select onchange="updateOrderStatus(${index}, this.value)">
                <option value="آزمایشی" ${(order.status || "آزمایشی") === "آزمایشی" ? "selected" : ""}>آزمایشی</option>
                <option value="در حال بررسی" ${order.status === "در حال بررسی" ? "selected" : ""}>در حال بررسی</option>
                <option value="تکمیل‌شده" ${order.status === "تکمیل‌شده" ? "selected" : ""}>تکمیل‌شده</option>
            </select>

            <details>
                <summary>مشاهده جزئیات سفارش</summary>
                <div>
                    ${(order.items || []).map(item => `
                        <p>
                            ${escapeHTML(item.name || "محصول")}
                            — تعداد: ${Number(item.quantity) || 0}
                            — قیمت: ${toman(Number(item.price) || 0)}
                        </p>
                    `).join("")}

                    <p>توضیحات مشتری: ${escapeHTML(order.note || "ندارد")}</p>
                </div>
            </details>

            <button class="delete-button" onclick="deleteOrder(${index})">
                حذف سفارش
            </button>
        </div>
    `).join("");
}

function updateOrderStatus(index, newStatus) {
    const orders = JSON.parse(localStorage.getItem("eloraOrders") || "[]");

    if (!orders[index]) return;

    orders[index].status = newStatus;
    localStorage.setItem("eloraOrders", JSON.stringify(orders));

    renderAdminOrders();
}

function deleteOrder(index) {
    if (!confirm("از حذف این سفارش آزمایشی مطمئنی؟")) return;

    const orders = JSON.parse(localStorage.getItem("eloraOrders") || "[]");

    if (!orders[index]) return;

    orders.splice(index, 1);
    localStorage.setItem("eloraOrders", JSON.stringify(orders));

    renderAdminOrders();
    alert("سفارش آزمایشی حذف شد.");
}
