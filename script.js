let carrinho = [];
const precoProdutos = {
  banana: {
    nome: "BANANA CAT HUB",
    preco: 20
  },
  maru: {
    nome: "MARU HUB",
    preco: 15
  }
};

function atualizarCarrinho(){
  const contador = document.getElementById("cartCount");
  const listaItens = document.getElementById("cartItems");
  const totalTexto = document.getElementById("cartTotal");
  let soma = 0;
  contador.innerText = carrinho.length;

  if(carrinho.length === 0){
    listaItens.innerHTML = "<p>Seu carrinho está vazio.</p>";
  }else{
    listaItens.innerHTML = "";
    carrinho.forEach((item, indice) => {
      soma += precoProdutos[item].preco;
      listaItens.innerHTML += `
        <div style="display:flex; justify-content:space-between; margin:12px 0;">
          <span>${precoProdutos[item].nome}</span>
          <button onclick="removerItem(${indice})" style="background:red; border:none; color:white; padding:4px 8px; border-radius:6px;">X</button>
        </div>
      `;
    })
  }
  totalTexto.innerText = "R$ " + soma + ",00";
}

function adicionarCarrinho(idProduto){
  carrinho.push(idProduto);
  atualizarCarrinho();
  abrirCarrinho();
}

function removerItem(indice){
  carrinho.splice(indice,1);
  atualizarCarrinho();
}

function abrirCarrinho(){
  document.getElementById("cartOverlay").style.display = "block";
  document.getElementById("cartPanel").style.transform = "translateX(0)";
}

function fecharCarrinho(){
  document.getElementById("cartOverlay").style.display = "none";
  document.getElementById("cartPanel").style.transform = "translateX(100%)";
}

function irCheckout(){
  if(carrinho.length === 0){
    alert("Adicione um produto primeiro!");
    return;
  }
  fecharCarrinho();
  document.getElementById("checkout").style.display = "flex";
}

function fecharCheckout(){
  document.getElementById("checkout").style.display = "none";
}

function copiarPix(){
  const campoPix = document.getElementById("pixCode");
  if(campoPix.value.trim() === ""){
    alert("Coloque o código PIX primeiro no arquivo index!");
    return;
  }
  campoPix.select();
  navigator.clipboard.writeText(campoPix.value);
  alert("✅ Código PIX copiado com sucesso!");
}

function marcarAguardando(){
  alert("✅ Agradecemos! Vamos confirmar o seu pagamento em breve!");
}

// ENVIO DO FORMULÁRIO
const formulario = document.getElementById("checkoutForm");
const botaoEnviar = document.getElementById("botaoEnviar");
formulario.addEventListener("submit", async function(evento){
  evento.preventDefault();
  botaoEnviar.innerText = "ENVIANDO PEDIDO...";
  botaoEnviar.disabled = true;

  let valorTotal = 0;
  carrinho.forEach(item => {
    valorTotal += precoProdutos[item].preco;
  })
  document.getElementById("paymentDescription").innerText = "Valor total do pedido: R$ " + valorTotal + ",00";

  const dados = new FormData(formulario);
  try{
    const resposta = await fetch("https://formspree.io/f/xljbkwoz", {
      method: "POST",
      body: dados,
      headers: {
        "Accept": "application/json"
      }
    })
    if(resposta.ok){
      fecharCheckout();
      document.getElementById("payment").style.display = "flex";
    }else{
      alert("❌ Falha ao enviar o pedido, tente novamente!");
    }
  }catch(erro){
    alert("❌ Sem internet, verifique a sua conexão!");
  }
  botaoEnviar.innerText = "Ir para o pagamento";
  botaoEnviar.disabled = false;
})

function fecharPagamento(){
  document.getElementById("payment").style.display = "none";
}

atualizarCarrinho();
