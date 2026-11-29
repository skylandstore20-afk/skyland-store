
/* ==============================
   SKYLAND STORE - SCRIPT
============================== */

// CONFIGURAÇÕES

const FORMULARIO_URL = "https://formspree.io/f/xljbkwoz";

// Coloque aqui um código PIX válido de cobrança.
// Para cobranças dinâmicas do Mercado Pago,
// será necessário conectar uma API pelo backend.
const PIX_COPIA_E_COLA = "";

// PRODUTOS

let carrinho = [];

const precoProdutos = {
  banana: {
    id: "banana",
    nome: "BANANA CAT HUB",
    preco: 20
  },

  maru: {
    id: "maru",
    nome: "MARU HUB",
    preco: 15
  }
};

// ELEMENTOS

const contador = document.getElementById("cartCount");
const listaItens = document.getElementById("cartItems");
const totalTexto = document.getElementById("cartTotal");

const formulario = document.getElementById("checkoutForm");
const botaoEnviar = document.getElementById("botaoEnviar");

const overlay = document.getElementById("cartOverlay");
const painelCarrinho = document.getElementById("cartPanel");

// FORMATAÇÃO DE DINHEIRO

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// CALCULAR TOTAL

function calcularTotal() {
  return carrinho.reduce((total, id) => {
    return total + precoProdutos[id].preco;
  }, 0);
}

// ATUALIZAR CARRINHO

function atualizarCarrinho() {

  contador.innerText = carrinho.length;

  listaItens.innerHTML = "";

  if (carrinho.length === 0) {

    listaItens.innerHTML = `
      <p>Seu carrinho está vazio.</p>
    `;

  } else {

    carrinho.forEach((id, indice) => {

      const produto = precoProdutos[id];

      const item = document.createElement("div");

      item.style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        padding: 14px 0;
        border-bottom: 1px solid #ffffff15;
      `;

      const nome = document.createElement("span");

      nome.textContent = produto.nome;

      const preco = document.createElement("strong");

      preco.textContent = formatarMoeda(produto.preco);

      const remover = document.createElement("button");

      remover.type = "button";
      remover.textContent = "✕";

      remover.style.cssText = `
        background: #e54848;
        border: none;
        color: white;
        padding: 8px 12px;
        border-radius: 7px;
        cursor: pointer;
      `;

      remover.addEventListener("click", () => {
        removerItem(indice);
      });

      const informacoes = document.createElement("div");

      informacoes.style.cssText = `
        display: flex;
        flex-direction: column;
        gap: 5px;
      `;

      informacoes.append(nome, preco);

      item.append(informacoes, remover);

      listaItens.appendChild(item);

    });

  }

  totalTexto.innerText = formatarMoeda(calcularTotal());

}

// ADICIONAR PRODUTO

function adicionarCarrinho(idProduto) {

  if (!precoProdutos[idProduto]) {
    alert("Produto não encontrado!");
    return;
  }

  carrinho.push(idProduto);

  atualizarCarrinho();

  abrirCarrinho();

}

// REMOVER PRODUTO

function removerItem(indice) {

  if (indice < 0 || indice >= carrinho.length) {
    return;
  }

  carrinho.splice(indice, 1);

  atualizarCarrinho();

}

// ABRIR CARRINHO

function abrirCarrinho() {

  overlay.style.display = "block";

  painelCarrinho.style.transform = "translateX(0)";

}

// FECHAR CARRINHO

function fecharCarrinho() {

  overlay.style.display = "none";

  painelCarrinho.style.transform = "translateX(100%)";

}

// CONTINUAR PARA CHECKOUT

function irCheckout() {

  if (carrinho.length === 0) {

    alert("Adicione um produto primeiro!");

    return;

  }

  fecharCarrinho();

  document.getElementById("checkout").style.display = "flex";

}

// FECHAR CHECKOUT

function fecharCheckout() {

  document.getElementById("checkout").style.display = "none";

}

// FECHAR PAGAMENTO

function fecharPagamento() {

  document.getElementById("payment").style.display = "none";

}

// COPIAR PIX

async function copiarPix() {

  const campoPix = document.getElementById("");

  if (!campoPix.value.trim()) {

    alert("O código PIX ainda não foi configurado!");

    return;

  }

  try {

    await navigator.clipboard.writeText(campoPix.value);

    alert("Código PIX copiado com sucesso!");

  } catch (erro) {

    campoPix.focus();
    campoPix.select();

    try {

      const sucesso = document.execCommand("copy");

      if (sucesso) {
        alert("Código PIX copiado!");
      } else {
        alert("Não foi possível copiar. Copie manualmente.");
      }

    } catch (erroCopia) {

      alert("Copie o código PIX manualmente.");

    }

  }

}

// AVISO DE PAGAMENTO

function marcarAguardando() {

  const status = document.getElementById("paymentStatus");

  status.innerText =
    "Pedido enviado! Aguardando confirmação do pagamento.";

  alert(
    "Seu pedido está aguardando confirmação. " +
    "Esta ação não confirma o pagamento."
  );

}

// ENVIO DO FORMULÁRIO

formulario.addEventListener("submit", async function(evento) {

  evento.preventDefault();

  if (carrinho.length === 0) {

    alert("Seu carrinho está vazio!");

    fecharCheckout();

    return;

  }

  if (!formulario.reportValidity()) {
    return;
  }

  botaoEnviar.innerText = "ENVIANDO PEDIDO...";

  botaoEnviar.disabled = true;

  try {

    const dados = new FormData(formulario);

    const produtos = carrinho.map(id => {
      return precoProdutos[id].nome;
    });

    const total = calcularTotal();

    const pedido = "SKY-" + Date.now();

    dados.append("Pedido", pedido);

    dados.append("Produtos", produtos.join(", "));

    dados.append("Quantidade", carrinho.length);

    dados.append("Valor total", formatarMoeda(total));

    const resposta = await fetch(FORMULARIO_URL, {

      method: "POST",

      body: dados,

      headers: {
        "Accept": "application/json"
      }

    });

    if (!resposta.ok) {
      throw new Error("Falha ao enviar o pedido.");
    }

    // ATUALIZAR PAGAMENTO

    document.getElementById("paymentDescription").innerText =
      "Pedido " + pedido + " | Total: " + formatarMoeda(total);

    document.getElementById("paymentStatus").innerText =
      "Aguardando confirmação do pagamento.";

    document.getElementById("pixCode").value =
      PIX_COPIA_E_COLA;

    // ABRIR PAGAMENTO

    fecharCheckout();

    document.getElementById("payment").style.display = "flex";

  } catch (erro) {

    console.error("Erro:", erro);

    alert(
      "Não foi possível enviar seu pedido. " +
      "Verifique sua conexão e tente novamente."
    );

  } finally {

    botaoEnviar.innerText = "Ir para o pagamento";

    botaoEnviar.disabled = false;

  }

});

// INICIALIZAÇÃO

atualizarCarrinho();



function copiarPix(){
  const campoPix = document.getElementById("00020126580014br.gov.bcb.pix01361d0731dc-1185-491f-a150-0f6b5464c1cd5204000053039865802BR5917Joao Pedro Araujo6009Sao Paulo62240520daqr384523334737361563040C04");
  const textoPix = campoPix.value.trim();
  if(textoPix === ""){
    alert("❌ Código PIX não foi cadastrado ainda!");
    return;
  }
  navigator.clipboard.writeText(textoPix).then(()=>{
    alert("✅ Código PIX copiado com sucesso!");
  }).catch(()=>{
    alert("⚠️ Se não copiou automaticamente, copie manualmente o código da caixa!");
  })
}

