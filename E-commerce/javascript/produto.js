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
        } catch (error) {
            console.error("Erro ao ler dados do usuário:", error);
        }
    } else {
        if (linkUsuario) linkUsuario.href = "login.html";
        if (nomeUsuario) nomeUsuario.textContent = "Entrar";
    }
})();

const API_URL = "http://localhost:8080/product";

const params = new URLSearchParams(window.location.search);
const produtoId = params.get("id");

const imgEl = document.getElementById("imagem");
const nomeEl = document.getElementById("nome");
const precoEl = document.getElementById("preco");
const descricaoEl = document.getElementById("descricao");
const btnCarrinho = document.getElementById("btnCarrinho");
const containerEl = document.getElementById("produtoContainer");

function formatarPreco(valor) {
    return Number(valor ?? 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function mostrarErro(mensagem) {
    if (!containerEl) return;
    containerEl.innerHTML = `
        <div class="info-produto">
            <h2>Ops!</h2>
            <p class="descricao">${mensagem}</p>
        </div>
    `;
}

async function carregarProduto() {
    if (!produtoId) {
        mostrarErro("Nenhum produto foi selecionado para visualização.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${encodeURIComponent(produtoId)}`);

        if (!response.ok) {
            throw new Error(`Erro ao buscar produto! Status: ${response.status}`);
        }

        const produto = await response.json();

        const nomeProduto = produto.name || "Produto sem nome";
        const urlImagem = produto.imageURL || produto.imageUrl || "";

        document.title = `${nomeProduto} - Loja do mestre André`;
        if (nomeEl) nomeEl.textContent = nomeProduto;
        if (precoEl) precoEl.textContent = formatarPreco(produto.price);
        if (descricaoEl) {
            descricaoEl.textContent = produto.description || "Sem descrição disponível.";
        }

        if (imgEl) {
            if (urlImagem) {
                imgEl.src = urlImagem;
                imgEl.alt = nomeProduto;
                imgEl.style.display = "";
            } else {
                imgEl.style.display = "none";
            }
        }

        if (btnCarrinho) {
            btnCarrinho.addEventListener("click", () => {
                if (typeof addToCart === "function") {
                    addToCart(produto, 1);
                } else {
                    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
                    const idx = cart.findIndex((item) => String(item.id) === String(produto.id));
                    if (idx > -1) {
                        cart[idx].quantity = (Number(cart[idx].quantity) || 1) + 1;
                    } else {
                        cart.push({
                            id: produto.id,
                            name: nomeProduto,
                            price: Number(produto.price) || 0,
                            imageURL: urlImagem,
                            quantity: 1
                        });
                    }
                    localStorage.setItem("cart", JSON.stringify(cart));
                    const badge = document.getElementById("cartCount");
                    if (badge) {
                        badge.textContent = cart.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0);
                    }
                }

                alert(`"${nomeProduto}" adicionado ao carrinho!`);
            });
        }
    } catch (error) {
        console.error("Erro ao carregar produto:", error);
        mostrarErro("Não foi possível carregar os detalhes desse produto.");
    }
}

carregarProduto();