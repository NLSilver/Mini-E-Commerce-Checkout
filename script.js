
const products = [
    { id: 1, name: "Notebook", category: "Notes", price: 50, img: "https://sugarpaper.com/cdn/shop/files/NBK75_LargeSpiralNotebook_Black_Cover.jpg?v=1702681330&width=1946" },
    { id: 2, name: "Binder", category: "Notes", price: 80, img: "https://cdn.schoolspecialty.com/2b9d8f72-6f6b-4569-9f58-b102012e63da/2130286_A_JPG%20Output.jpg?width=700&height=700&fit=bounds&canvas=700,700&bg-color=ffffff" },
    { id: 3, name: "Pen", category: "Writing", price: 15, img: "https://img.lazcdn.com/g/p/3cfd93498b23f9d1b64e29daa245bcd7.jpg_720x720q80.jpg" },
    { id: 4, name: "Pencil", category: "Writing", price: 12, img: "https://img.lakeshorelearning.com/is/image/OCProduction/sdx33312" },
    { id: 5, name: "Sticky Notes", category: "Paper", price: 60, img: "https://www.hobbycraft.co.uk/dw/image/v2/BHCG_PRD/on/demandware.static/-/Sites-hobbycraft-uk-master/default/dw74b8ef6d/images/large/670086_1000_3_-sticky-notes-selection-stationary.jpg?sw=554&q=85" },
    { id: 6, name: "Index Cards", category: "Paper", price: 40, img: "https://www.pitsco.com/cdn/shop/files/15337_productdetail_01.jpg?v=1718130517&width=800" }
];

let cart = [];
let selectedProductId = null;

function renderProducts() {
    const productList = document.getElementById('productList');
    productList.innerHTML = products.map(product => `
        <div class="col">
            <div class="card shadow-sm h-100">
                <img src="${product.img}" class="card-img-top" alt="${product.name}" style="height: 180px; object-fit: contain; padding: 10px;">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${product.name}</h5>
                    <p class="card-text text-muted mb-3">${product.category}</p>
                    <p class="card-text text-primary fw-bold mb-3">₱${product.price.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                    <button class="btn btn-outline-primary btn-sm w-100 mt-auto" 
                            onclick="prepareAddToCart(${product.id})" 
                            data-bs-toggle="modal" 
                            data-bs-target="#quantityModal">
                        <i class="bi bi-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function prepareAddToCart(id) {
    selectedProductId = id;
    document.getElementById('quantity').value = 1;
}

function addToCart() {
    const qty = parseInt(document.getElementById('quantity').value);
    if (isNaN(qty) || qty <= 0) return;

    const product = products.find(p => p.id === selectedProductId);
    const existingItem = cart.find(item => item.id === selectedProductId);

    if (existingItem) {
        existingItem.qty += qty;
    } else {
        cart.push({ ...product, qty });
    }

    renderCart();
    bootstrap.Modal.getInstance(document.getElementById('quantityModal')).hide();
}

function renderCart() {
    const cartTableBody = document.getElementById('cartTableBody');
    const summary = document.getElementById('summary');
    
    if (cart.length === 0) {
        cartTableBody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-3">Cart is empty</td></tr>';
        summary.innerHTML = '<div class="text-end fw-bold">Grand Total: ₱0.00</div>';
        return;
    }

    cartTableBody.innerHTML = cart.map(item => `
        <tr>
            <td class="small">${item.name}</td>
            <td>${item.qty}</td>
            <td class="text-end small">
                ₱${(item.price * item.qty).toLocaleString()} 
                <button class="btn btn-sm text-danger p-0 ms-1" onclick="removeItem(${item.id})"><i class="bi bi-x-circle"></i></button>
            </td>
        </tr>
    `).join('');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const discount = subtotal >= 750 ? subtotal * 0.10 : 0;
    const tax = (subtotal - discount) * 0.12;
    const shipping = subtotal >= 500 ? 0 : 80;
    const grandTotal = (subtotal - discount) + tax + shipping;

    summary.innerHTML = `
        <div class="d-flex justify-content-between small"><span>Subtotal:</span><span>₱${subtotal.toLocaleString()}</span></div>
        <div class="d-flex justify-content-between small text-success"><span>Discount (10%):</span><span>-₱${discount.toLocaleString()}</span></div>
        <div class="d-flex justify-content-between small"><span>Tax (12%):</span><span>₱${tax.toLocaleString()}</span></div>
        <div class="d-flex justify-content-between small"><span>Shipping:</span><span>${shipping === 0 ? 'FREE' : '₱' + shipping}</span></div>
        <div class="d-flex justify-content-between fw-bold mt-1"><span>Grand Total:</span><span>₱${grandTotal.toLocaleString()}</span></div>
    `;
}

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    renderCart();
}

function clearCart() {
    if (confirm("Clear all items?")) {
        cart = [];
        renderCart();
    }
}

function toggleAddress() {
    const delOption = document.getElementById('delOption').value;
    const addressDiv = document.getElementById('addressDiv');
    const addressInput = document.getElementById('custAddress');
    if (delOption === 'Delivery') {
        addressDiv.classList.remove('d-none');
        addressInput.required = true;
    } else {
        addressDiv.classList.add('d-none');
        addressInput.required = false;
        addressInput.value = "";
    }
}

// Form Validation & Final Receipt (Requirement D & E)
document.getElementById('checkoutForm').addEventListener('submit', function(e) {
    e.preventDefault();
    if (!this.checkValidity() || cart.length === 0) {
        if(cart.length === 0) alert("Please add items to your cart first.");
        this.classList.add('was-validated');
    } else {
        generateReceipt();
    }
});

function generateReceipt() {
    const orderId = "ORD-2026-" + Math.floor(100000 + Math.random() * 900000);
    const name = document.getElementById('custName').value;
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const discount = subtotal >= 1000 ? subtotal * 0.10 : 0;
    const tax = (subtotal - discount) * 0.12;
    const shipping = subtotal >= 500 ? 0 : 80;
    const grandTotal = (subtotal - discount) + tax + shipping;

    let itemsList = cart.map(item => `
        <div class="d-flex justify-content-between small">
            <span>${item.name} x${item.qty}</span>
            <span>₱${(item.price * item.qty).toLocaleString()}</span>
        </div>
    `).join('');

    document.getElementById('receiptContent').innerHTML = `
        <div id="printableArea">
            <h5 class="text-center">MINI-ECO RECEIPT</h5>
            <p class="text-center small text-muted">${new Date().toLocaleString()}</p>
            <div class="small mb-3">
                <strong>Order ID:</strong> ${orderId}<br>
                <strong>Customer:</strong> ${name}
            </div>
            <hr>
            ${itemsList}
            <hr>
            <div class="text-end small">
                Subtotal: ₱${subtotal.toLocaleString()}<br>
                Discount: -₱${discount.toLocaleString()}<br>
                VAT (12%): ₱${tax.toLocaleString()}<br>
                Shipping: ₱${shipping.toLocaleString()}<br>
                <h6 class="mt-2 fw-bold">Grand Total: ₱${grandTotal.toLocaleString()}</h6>
            </div>
        </div>
        <button class="btn btn-dark w-100 mt-3 d-print-none" onclick="window.print()">
            <i class="bi bi-printer"></i> Print Receipt
        </button>
    `;
    new bootstrap.Modal(document.getElementById('receiptModal')).show();
}

document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    renderCart();
    document.getElementById('button-add').onclick = () => document.getElementById('quantity').value++;
    document.getElementById('button-minus').onclick = () => {
        let input = document.getElementById('quantity');
        if (input.value > 1) input.value--;
    };
    document.getElementById('confirmAddBtn').onclick = addToCart;
    document.getElementById('clearCartBtn').onclick = clearCart;
});