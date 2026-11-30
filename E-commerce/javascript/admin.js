
const API_URL = "http://localhost:8080/product";
const CATEGORY_URL = "http://localhost:8080/categories";

const productForm = document.getElementById("productForm");
const productsList = document.getElementById("productsList");

const productId = document.getElementById("productId");
const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelEdit = document.getElementById("cancelEdit");
const formMessage = document.getElementById("formMessage");

const filterCategory = document.getElementById("filterCategory");


// ======================================
// CARREGAR CATEGORIAS
// ======================================

async function carregarCategorias() {

    const selectCategoria = document.getElementById("categoryId");

    try {

        const response = await fetch(CATEGORY_URL);

        if (!response.ok) {
            throw new Error("Erro ao buscar categorias!");
        }

        const categorias = await response.json();

        // Select do formulário
        selectCategoria.innerHTML =
            '<option value="">Selecione uma categoria</option>';

        // Select do filtro
        filterCategory.innerHTML =
            '<option value="">Todas as categorias</option>';

        categorias.forEach(categoria => {

            // Categoria do formulário
            const optionFormulario = document.createElement("option");

            optionFormulario.value = categoria.id;
            optionFormulario.textContent = categoria.name;

            selectCategoria.appendChild(optionFormulario);

            // Categoria do filtro
            const optionFiltro = document.createElement("option");

            optionFiltro.value = categoria.id;
            optionFiltro.textContent = categoria.name;

            filterCategory.appendChild(optionFiltro);

        });

    } catch (error) {

        console.error("Erro ao carregar categorias:", error);

        selectCategoria.innerHTML =
            '<option value="">Erro ao carregar categorias</option>';

        filterCategory.innerHTML =
            '<option value="">Erro ao carregar categorias</option>';

    }
}


// ======================================
// LISTAR PRODUTOS
// ======================================

async function carregarProdutos() {

    try {

        const categoriaSelecionada = filterCategory.value;

        const url = categoriaSelecionada
            ? `${API_URL}/category/${categoriaSelecionada}`
            : API_URL;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Erro ao buscar produtos!");
        }

        const produtos = await response.json();

        productsList.innerHTML = "";

        if (produtos.length === 0) {

            productsList.textContent =
                "Nenhum produto encontrado nesta categoria.";

            return;
        }

        produtos.forEach(produto => {

            const card = document.createElement("div");
            card.classList.add("product-card");

            // Imagem
            const imagem = document.createElement("img");
            imagem.src = produto.imageURL;
            imagem.alt = produto.name;

            imagem.onerror = () => {
                imagem.style.display = "none";
            };

            // Nome
            const nome = document.createElement("h3");
            nome.textContent = produto.name;

            // Descrição
            const descricao = document.createElement("p");
            descricao.textContent = produto.description;

            // Preço
            const preco = document.createElement("p");

            preco.textContent = Number(produto.price).toLocaleString(
                "pt-BR",
                {
                    style: "currency",
                    currency: "BRL"
                }
            );

            // Quantidade
            const quantidade = document.createElement("p");
            quantidade.textContent = `Estoque: ${produto.quantity}`;

            // Categoria
            const categoria = document.createElement("p");

            categoria.textContent =
                `Categoria: ${produto.category?.name ?? "Sem categoria"}`;

            // Botão editar
            const botaoEditar = document.createElement("button");

            botaoEditar.textContent = "Editar";
            botaoEditar.classList.add("btn-edit");

            botaoEditar.addEventListener("click", () => {
                editarProduto(produto);
            });

            // Botão excluir
            const botaoExcluir = document.createElement("button");

            botaoExcluir.textContent = "Excluir";
            botaoExcluir.classList.add("btn-delete");

            botaoExcluir.addEventListener("click", () => {
                excluirProduto(produto.id);
            });

            // Área dos botões
            const actions = document.createElement("div");

            actions.classList.add("product-actions");

            actions.appendChild(botaoEditar);
            actions.appendChild(botaoExcluir);

            // Montar card
            card.appendChild(imagem);
            card.appendChild(nome);
            card.appendChild(descricao);
            card.appendChild(preco);
            card.appendChild(quantidade);
            card.appendChild(categoria);
            card.appendChild(actions);

            productsList.appendChild(card);

        });

    } catch (error) {

        console.error("Erro ao carregar produtos:", error);

        productsList.textContent =
            "Não foi possível carregar os produtos.";

    }
}


// ======================================
// CADASTRAR OU ATUALIZAR PRODUTO
// ======================================

productForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const produto = {

        name: document.getElementById("name").value.trim(),

        description: document.getElementById("description").value.trim(),

        price: Number(document.getElementById("price").value),

        category: Number(document.getElementById("categoryId").value),

        imageURL: document.getElementById("imageURL").value.trim(),

        quantity: Number(document.getElementById("quantity").value)

    };

    const editando = productId.value !== "";

    const url = editando
        ? `${API_URL}/${productId.value}`
        : API_URL;

    const metodo = editando ? "PUT" : "POST";

    try {

        const response = await fetch(url, {

            method: metodo,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(produto)

        });

        if (!response.ok) {

            const mensagem = await response.text();

            throw new Error(mensagem || "Erro ao salvar produto!");

        }

        formMessage.textContent = editando
            ? "Produto atualizado com sucesso!"
            : "Produto cadastrado com sucesso!";

        limparFormulario();

        await carregarProdutos();

    } catch (error) {

        console.error("Erro ao salvar produto:", error);

        formMessage.textContent = error.message;

    }

});


// ======================================
// EDITAR PRODUTO
// ======================================

function editarProduto(produto) {

    productId.value = produto.id;

    document.getElementById("name").value = produto.name;

    document.getElementById("description").value = produto.description;

    document.getElementById("price").value = produto.price;

    document.getElementById("categoryId").value =
        produto.category?.id ?? "";

    document.getElementById("imageURL").value = produto.imageURL;

    document.getElementById("quantity").value = produto.quantity;

    formTitle.textContent = "Editar Produto";

    submitButton.textContent = "Salvar Alterações";

    cancelEdit.hidden = false;

    formMessage.textContent = "";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// ======================================
// EXCLUIR PRODUTO
// ======================================

async function excluirProduto(id) {

    const confirmar = confirm(
        "Tem certeza que deseja excluir este produto?"
    );

    if (!confirmar) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Erro ao excluir produto!");
        }

        formMessage.textContent = "Produto excluído com sucesso!";

        await carregarProdutos();

    } catch (error) {

        console.error("Erro ao excluir produto:", error);

        formMessage.textContent = error.message;

    }

}


// ======================================
// LIMPAR FORMULÁRIO
// ======================================

function limparFormulario() {

    productForm.reset();

    productId.value = "";

    formTitle.textContent = "Adicionar Produto";

    submitButton.textContent = "Adicionar Produto";

    cancelEdit.hidden = true;

}


// ======================================
// CANCELAR EDIÇÃO
// ======================================

cancelEdit.addEventListener("click", () => {

    limparFormulario();

    formMessage.textContent = "";

});


// ======================================
// FILTRO DE CATEGORIAS
// ======================================

filterCategory.addEventListener("change", () => {

    carregarProdutos();

});


// ======================================
// INICIALIZAÇÃO
// ======================================

async function inicializarPainel() {

    await carregarCategorias();

    await carregarProdutos();

}

inicializarPainel();