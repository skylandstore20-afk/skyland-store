let carrinho = [];
const PIX_COPIA_E_COLA = "00020126580014br.gov.bcb.pix01361d0731dc-1185-491f-a150-0f6b5464c1cd5204000053039865802BR5917Joao Pedro Araujo6009Sao Paulo62240520daqr384523334795917263043CAF";
const precoProdutos = {
  banana: {nome:"BANANA CAT HUB", valor:20},
  maru: {nome:"MARU HUB", valor:15}
};

function abrirCarrinho(){
  document.getElementById("cartOverlay").style.display = "block";
  document.getElementById("cartPanel").style.transform = "translateX(0)";
}

function fecharCarrinho(){
  document.getElementById("cartOverlay").style.display = "none";
  document.getElementById("cartPanel").style.transform = "translateX(100%)";
}

function adicionarCarrinho(idProduto){
  carrinho.push(idProduto);
  atualizarCarrinho();
  abrirCarrinho();
}

function atualizarCarrinho(){
  document.getElementById("cartCount").innerText = carrinho.length;
  let htmlItens = "";
  let total = 0;
  carrinho.forEach((item)=>{
    htmlItens += `<p>${precoProdutos[item].nome} - R$ ${precoProdutos[item].valor},00</p>`;
    total += precoProdutos[item].valor;
  })
  if(carrinho.length === 0){
    htmlItens = "<p>Seu carrinho está vazio!</p>";
  }
  document.getElementById("cartItems").innerHTML = htmlItens;
  document.getElementById("cartTotal").innerText = `R$ ${total},00`;
}

function irCheckout(){
  fecharCarrinho();
  document.getElementById("checkout").style.display = "flex";
}

function fecharCheckout(){
  document.getElementById("checkout").style.display = "none";
}

function fecharPagamento(){
  document.getElementById("payment").style.display = "none";
}

document.addEventListener("DOMContentLoaded", function(){
  const formulario = document.getElementById("checkoutForm");
  formulario.addEventListener("submit", function(e){
    e.preventDefault();
    fecharCheckout();
    document.getElementById("payment").style.display = "flex";
  })
})

function copiarPix(){
  const campoPix = document.getElementById("pixCode");
  const textoPix = campoPix.value.trim();
  if(textoPix === ""){
    alert("❌ Código PIX ainda não foi cadastrado!");
    return;
  }
  navigator.clipboard.writeText(textoPix).then(()=>{
    alert("✅ Código PIX copiado!");
  }).catch(()=>{
    alert("⚠️ Copie manualmente o código da caixa!");
  })
}

function marcarAguardando(){
  alert("✅ Você marcou que já fez o pagamento! A nossa equipe vai analisar o seu pedido!")
}
