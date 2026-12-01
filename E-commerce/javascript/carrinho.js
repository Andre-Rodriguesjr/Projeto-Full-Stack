(() => {
    const btnMenu = document.getElementById("menuBtn");
    const menuLateral = document.getElementById("sidebar");

    if (btnMenu && menuLateral) {
        btnMenu.addEventListener("click", () => {
            menuLateral.classList.toggle("active");
        });
    }

    const linkUsuario = document.getElementById("userLink");
    const nomeUsuario = document.getElementById("userName");
    const linkAdmin = document.getElementById("adminLink");

    const userRaw = localStorage.getItem("user");

    if (userRaw) {
        try {
            const userData = JSON.parse(userRaw);
            if (linkUsuario) linkUsuario.href = "perfil.html";
            if (nomeUsuario) nomeUsuario.textContent = userData.username;
            if (userData.role === "ADMIN" && linkAdmin) {
                linkAdmin.style.display = "block";
            }
        } catch (e) {
            console.error("Erro ao ler dados do usuário:", e);
        }
    } else {
        if (linkUsuario) linkUsuario.href = "login.html";
        if (nomeUsuario) nomeUsuario.textContent = "Entrar";
    }

    const cartItemsList = document.getElementById("cartItemsList");
    const totalItensEl = document.getElementById("totalItens");
    const totalValorEl = document.getElementById("totalValor");
    const btnFinalizar = document.getElementById("btnFinalizar");
    const btnLimpar = document.getElementById("btnLimpar");

    function formatarPreco(valor) {
        return Number(valor ?? 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    function renderizarCarrinho() {
        if (!cartItemsList) return;

        const itens = typeof getCart === "function" ? getCart() : [];
        cartItemsList.innerHTML = "";

        if (itens.length === 0) {
            cartItemsList.innerHTML = `<p class="carrinho-vazio">Seu carrinho está vazio no momento.</p>`;
            if (totalItensEl) totalItensEl.textContent = "0";
            if (totalValorEl) totalValorEl.textContent = formatarPreco(0);
            return;
        }

        itens.forEach((item) => {
            const card = document.createElement("div");
            card.classList.add("cart-card");

            const img = document.createElement("img");
            img.src = item.imageURL || item.imageUrl || "";
            img.alt = item.name || "Produto";
            img.onerror = () => {
                img.style.display = "none";
            };

            const info = document.createElement("div");
            info.classList.add("cart-info");

            const nome = document.createElement("h3");
            nome.textContent = item.name || "Produto";

            const precoUnit = document.createElement("p");
            precoUnit.textContent = `Unitário: ${formatarPreco(item.price)}`;

            const subtotalItem = document.createElement("p");
            subtotalItem.classList.add("subtotal-item");
            const subtotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);
            subtotalItem.textContent = `Subtotal: ${formatarPreco(subtotal)}`;

            info.appendChild(nome);
            info.appendChild(precoUnit);
            info.appendChild(subtotalItem);

            const acoes = document.createElement("div");
            acoes.classList.add("cart-acoes");

            const btnMenos = document.createElement("button");
            btnMenos.type = "button";
            btnMenos.textContent = "-";
            btnMenos.addEventListener("click", () => {
                updateCartItemQuantity(item.id, -1);
                renderizarCarrinho();
            });

            const qtd = document.createElement("span");
            qtd.textContent = item.quantity || 1;

            const btnMais = document.createElement("button");
            btnMais.type = "button";
            btnMais.textContent = "+";
            btnMais.addEventListener("click", () => {
                updateCartItemQuantity(item.id, 1);
                renderizarCarrinho();
            });

            const btnRemover = document.createElement("button");
            btnRemover.type = "button";
            btnRemover.classList.add("btn-remover");
            btnRemover.textContent = "Remover";
            btnRemover.addEventListener("click", () => {
                removeFromCart(item.id);
                renderizarCarrinho();
            });

            acoes.appendChild(btnMenos);
            acoes.appendChild(qtd);
            acoes.appendChild(btnMais);
            acoes.appendChild(btnRemover);

            card.appendChild(img);
            card.appendChild(info);
            card.appendChild(acoes);

            cartItemsList.appendChild(card);
        });

        if (totalItensEl) totalItensEl.textContent = getCartTotalItems();
        if (totalValorEl) totalValorEl.textContent = formatarPreco(getCartSubtotal());
    }

    if (btnFinalizar) {
        btnFinalizar.addEventListener("click", () => {
            const itens = getCart();
            if (itens.length === 0) {
                alert("Seu carrinho está vazio!");
                return;
            }
            alert(`Compra finalizada! Total: ${formatarPreco(getCartSubtotal())}`);
            clearCart();
            renderizarCarrinho();
        });
    }

    if (btnLimpar) {
        btnLimpar.addEventListener("click", () => {
            clearCart();
            renderizarCarrinho();
        });
    }

    renderizarCarrinho();
})();