const CART_STORAGE_KEY = "cart";

function getCart() {
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Erro ao ler carrinho do localStorage:", error);
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateCartBadge();
}

function addToCart(product, quantity = 1) {
    if (!product || !product.id) {
        console.warn("Produto inválido para adicionar ao carrinho:", product);
        return;
    }

    const qty = Math.max(1, Number(quantity) || 1);
    const cart = getCart();
    const existingIndex = cart.findIndex((item) => String(item.id) === String(product.id));

    if (existingIndex > -1) {
        cart[existingIndex].quantity = (Number(cart[existingIndex].quantity) || 1) + qty;
    } else {
        cart.push({
            id: product.id,
            name: product.name || "Produto",
            price: Number(product.price) || 0,
            imageURL: product.imageURL || product.imageUrl || "",
            quantity: qty
        });
    }

    saveCart(cart);
}

function updateCartItemQuantity(productId, delta) {
    const cart = getCart();
    const index = cart.findIndex((item) => String(item.id) === String(productId));
    if (index === -1) return;

    const novaQtd = (Number(cart[index].quantity) || 1) + delta;
    if (novaQtd <= 0) {
        cart.splice(index, 1);
    } else {
        cart[index].quantity = novaQtd;
    }

    saveCart(cart);
}

function removeFromCart(productId) {
    const cart = getCart().filter((item) => String(item.id) !== String(productId));
    saveCart(cart);
}

function clearCart() {
    saveCart([]);
}

function getCartTotalItems() {
    return getCart().reduce((acc, item) => acc + (Number(item.quantity) || 1), 0);
}

function getCartSubtotal() {
    return getCart().reduce(
        (acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 1),
        0
    );
}

function updateCartBadge() {
    const badge = document.getElementById("cartCount");
    if (badge) {
        badge.textContent = getCartTotalItems();
    }
}

document.addEventListener("DOMContentLoaded", updateCartBadge);
updateCartBadge();