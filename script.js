// SKYLAND STORE — carrinho, checkout e PIX
// Para trocar o PIX, edite somente o texto entre aspas nesta linha:
const PIX_COPIA_E_COLA = "00020126580014br.gov.bcb.pix01361d0731dc-1185-491f-a150-0f6b5464c1cd5204000053039865802BR5917Joao Pedro Araujo6009Sao Paulo62240520daqr38452333472714056304C9A4";

const produtos = {
  banana: { nome: "BANANA CAT HUB", preco: 20.00 },
  maru: { nome: "MARU HUB", preco: 15.00 }
};

let carrinho = {};

const porId = id => document.getElementById(id);
const formatarMoeda = valor => valor.toLocaleString("pt-BR", {
  style: "currency", currency: "BRL"
});

function totalCarrinho() {
  return Object.entries(carrinho).reduce((total, [id, qtd]) =>
    total + produtos[id].preco * qtd, 0);
}

function resumoPedido() {
  const linhas = Object.entries(carrinho).map(([id, qtd]) =>
    `${produtos[id].nome} × ${qtd}: ${formatarMoeda(produtos[id].preco * qtd)}`
  );
  return linhas.join("<br>") +
    `<br><strong>Total: ${formatarMoeda(totalCarrinho())}</strong>`;
}

function atualizarCarrinho() {
  const itens = porId("cartItems");
  const quantidade = Object.values(carrinho).reduce((a, b) => a + b, 0);
  porId("cartCount").textContent = quantidade;
  porId("cartTotal").textContent = formatarMoeda(totalCarrinho());

  const entradas = Object.entries(carrinho);
  if (!entradas.length) {
    itens.innerHTML = '<p class="cart-empty">Seu carrinho está vazio.</p>';
    return;
  }

  itens.innerHTML = entradas.map(([id, qtd]) => {
    const produto = produtos[id];
    return `<div class="cart-item">
      <div>
        <strong>${produto.nome}</strong>
        <small>${formatarMoeda(produto.preco)} cada</small>
        <div class="quantity-controls">
          <button onclick="alterarQuantidade('${id}', -1)" aria-label="Diminuir">−</button>
          <span>${qtd}</span>
          <button onclick="alterarQuantidade('${id}', 1)" aria-label="Aumentar">+</button>
          <button class="remove-button" onclick="removerProduto('${id}')">Remover</button>
        </div>
      </div>
      <strong>${formatarMoeda(produto.preco * qtd)}</strong>
    </div>`;
  }).join("");
}

function adicionarCarrinho(id) {
  if (!produtos[id]) return;
  carrinho[id] = (carrinho[id] || 0) + 1;
  atualizarCarrinho();
  abrirCarrinho();
}

function alterarQuantidade(id, delta) {
  if (!carrinho[id]) return;
  carrinho[id] += delta;
  if (carrinho[id] <= 0) delete carrinho[id];
  atualizarCarrinho();
}

function removerProduto(id) {
  delete carrinho[id];
  atualizarCarrinho();
}

function abrirCarrinho() {
  porId("cartOverlay").style.display = "block";
  porId("cartPanel").classList.add("open");
}

function fecharCarrinho() {
  porId("cartOverlay").style.display = "none";
  porId("cartPanel").classList.remove("open");
}

function irCheckout() {
  if (!Object.keys(carrinho).length) {
    alert("Adicione pelo menos um produto ao carrinho.");
    return;
  }
  fecharCarrinho();
  porId("checkoutSummary").innerHTML = resumoPedido();
  porId("checkout").style.display = "flex";
}

function fecharCheckout() {
  porId("checkout").style.display = "none";
}

function mostrarPagamento() {
  const nome = porId("customerName").value.trim();
  if (!nome) {
    alert("Digite seu nome para identificar o pedido.");
    porId("customerName").focus();
    return;
  }
  if (!PIX_COPIA_E_COLA || PIX_COPIA_E_COLA.includes("COLE_SEU")) {
    alert("O código PIX ainda não foi configurado no script.js.");
    return;
  }

  const nomeSeguro = nome.replace(/[&<>"']/g, c =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  porId("paymentSummary").innerHTML =
    `Pedido de: ${nomeSeguro}<br>${resumoPedido()}`;

  porId("pixCode").value = PIX_COPIA_E_COLA;
  porId("paymentStatus").textContent = "";
  fecharCheckout();
  porId("payment").style.display = "flex";
}

function fecharPagamento() {
  porId("payment").style.display = "none";
}

async function copiarPix() {
  const campo = porId("pixCode");
  const status = porId("paymentStatus");
  campo.value = PIX_COPIA_E_COLA;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(PIX_COPIA_E_COLA);
    } else {
      campo.focus();
      campo.select();
      campo.setSelectionRange(0, campo.value.length);
      if (!document.execCommand("copy")) throw new Error("Falha ao copiar");
    }
    status.textContent = "PIX copiado! Confira o recebedor e o valor no app do banco.";
  } catch (erro) {
    campo.focus();
    campo.select();
    status.textContent = "Não foi possível copiar automaticamente. Pressione e segure o código e escolha Copiar.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  atualizarCarrinho();
  porId("pixCode").value = PIX_COPIA_E_COLA;
});
