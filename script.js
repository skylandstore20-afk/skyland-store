
let carrinho = [];

const PIX_COPIA_E_COLA = "00020126580014br.gov.bcb.pix01361d0731dc-1185-491f-a150-0f6b5464c1cd5204000053039865802BR5917Joao Pedro Araujo6009Sao Paulo62240520daqr384523334781423463048AC7";

const precoProdutos = {
  banana: { nome: "BANANA CAT HUB", valor: 20 },
  maru: { nome: "MARU HUB", valor: 15 }
};

// Abrir e fechar carrinho
function abrirCarrinho() {
  document.getElementById("cartOverlay").style.display = "block";
  document.getElementById("cartPanel").style.transform = "translateX(0)";
}

function fecharCarrinho() {
  document.getElementById("cartOverlay").style.display = "none";
  document.getElementById("cartPanel").style.transform = "translateX(100%)";
}

// Produtos
function adicionarCarrinho(idProduto) {
  if (!precoProdutos[idProduto]) return;

  carrinho.push(idProduto);
  atualizarCarrinho();
  abrirCarrinho();
}

function atualizarCarrinho() {
  const contador = document.getElementById("cartCount");
  const itens = document.getElementById("cartItems");
  const totalElemento = document.getElementById("cartTotal");

  if (!contador || !itens || !totalElemento) return;

  contador.innerText = carrinho.length;

  let total = 0;
  let htmlItens = "";

  carrinho.forEach((item) => {
    const produto = precoProdutos[item];
    total += produto.valor;

    htmlItens += `
      <p>${produto.nome} - R$ ${produto.valor.toFixed(2).replace(".", ",")}</p>
    `;
  });

  if (carrinho.length === 0) {
    htmlItens = "<p>Seu carrinho está vazio!</p>";
  }

  itens.innerHTML = htmlItens;
  totalElemento.innerText =
    `R$ ${total.toFixed(2).replace(".", ",")}`;
}

// Checkout
function irCheckout() {
  if (carrinho.length === 0) {
    alert("Adicione um produto ao carrinho primeiro!");
    return;
  }

  fecharCarrinho();

  document.getElementById("checkout").style.display = "flex";
}

function fecharCheckout() {
  document.getElementById("checkout").style.display = "none";
}

// Pagamento
function fecharPagamento() {
  document.getElementById("payment").style.display = "none";
}

function mostrarPagamento() {
  const campoPix = document.getElementById("pixCode");

  if (campoPix) {
    campoPix.value = PIX_COPIA_E_COLA;
  }

  document.getElementById("payment").style.display = "flex";
}

// Copiar PIX
function copiarPix() {
  const campoPix = document.getElementById("pixCode");

  if (!campoPix || !PIX_COPIA_E_COLA ||
      PIX_COPIA_E_COLA === "00020126580014br.gov.bcb.pix01361d0731dc-1185-491f-a150-0f6b5464c1cd5204000053039865802BR5917Joao Pedro Araujo6009Sao Paulo62240520daqr384523334795917263043CAF") {
    alert("Cadastre seu código PIX no script.js primeiro!");
    return;
  }

  campoPix.value = PIX_COPIA_E_COLA;
  campoPix.select();
  campoPix.setSelectionRange(0, 99999);

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(PIX_COPIA_E_COLA)
      .then(() => alert("Código PIX copiado!"))
      .catch(() => alert("Copie o código manualmente da caixa."));
  } else {
    try {
      document.execCommand("copy");
      alert("Código PIX copiado!");
    } catch (erro) {
      alert("Copie o código manualmente da caixa.");
    }
  }
}

// Marcar pagamento como realizado
function marcarAguardando() {
  alert(
    "Seu aviso foi registrado nesta página. " +
    "A equipe ainda precisa conferir o recebimento do PIX."
  );
}

// Inicialização
document.addEventListener("DOMContentLoaded", function() {
  atualizarCarrinho();

  const campoPix = document.getElementById("pixCode");

  if (campoPix) {
    campoPix.value = PIX_COPIA_E_COLA;
  }

  const formulario = document.getElementById("checkoutForm");

  if (formulario) {
    formulario.addEventListener("submit", function(e) {
      e.preventDefault();

      fecharCheckout();
      mostrarPagamento();
    });
  }
});
