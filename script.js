let produtoEscolhido = "";
let valorEscolhido = 0;

function gerarNumeroPedido(){
    return "SKY" + Date.now();
}

function selecionarProduto(nomeProduto, valorProduto){
    produtoEscolhido = nomeProduto;
    valorEscolhido = valorProduto;
    document.getElementById("campoProduto").value = produtoEscolhido;
    document.getElementById("campoValor").value = valorEscolhido;
    document.getElementById("areaPedido").classList.remove("oculto");
    document.getElementById("areaPix").classList.add("oculto");
}

async function enviarFormulario(event){
    event.preventDefault();
    const formulario = document.getElementById("formPedido");
    const dadosForm = new FormData(formulario);
    const numeroPedido = gerarNumeroPedido();
    dadosForm.append("numeroPedido", numeroPedido);

    await fetch("https://formspree.io/f/xljbkwoz",{
        method:"POST",
        body: dadosForm,
        headers:{
            'Accept': 'application/json'
        }
    })
    .then(resposta => {
        if(resposta.ok){
            const pedidoCliente = {
                numeroPedido: numeroPedido,
                email: dadosForm.get("email").toLowerCase(),
                produto: produtoEscolhido,
                valor: valorEscolhido,
                status: "⏳ AGUARDANDO PAGAMENTO"
            };
            let meusPedidosSalvos = JSON.parse(localStorage.getItem("meusPedidosSkyland")) || [];
            meusPedidosSalvos.push(pedidoCliente);
            localStorage.setItem("meusPedidosSkyland", JSON.stringify(meusPedidosSalvos));

            setTimeout(function(){
                document.getElementById("textoProduto").innerText = "Produto: " + produtoEscolhido;
                document.getElementById("textoValor").innerText = "Valor: R$ " + valorEscolhido + ",00";
                document.getElementById("areaPix").classList.remove("oculto");
                alert(`✅ Pedido criado! Seu número do pedido é: ${numeroPedido}! Guarde esse número!`);
            },700);
        }else{
            alert("❌ Houve um erro ao enviar o pedido, tente novamente!");
        }
    })
    .catch(erro => {
        alert("❌ Falha na conexão, verifique a internet e tente novamente!");
    })
}

function copiarPix(){
    let textoPix = document.getElementById("codigoPix");
    textoPix.select();
    navigator.clipboard.writeText(textoPix.value);
    alert("✅ Código PIX copiado!");
}

function consultarMeusPedidos(){
    const listaPedidosSalvos = JSON.parse(localStorage.getItem("meusPedidosSkyland")) || [];
    const caixaResultado = document.getElementById("resultadoConsulta");
    if(listaPedidosSalvos.length === 0){
        caixaResultado.innerHTML = `<p>Você ainda não tem nenhum pedido salvo nesse navegador!</p>`;
    }else{
        let htmlPedidos = `<h3>📦 SEUS PEDIDOS:</h3>`;
        listaPedidosSalvos.forEach(pedido => {
            htmlPedidos += `
            <div style="border:1px solid #222; padding:15px; margin:10px 0;">
                <p><strong>Nº Pedido:</strong> ${pedido.numeroPedido}</p>
                <p><strong>Produto:</strong> ${pedido.produto}</p>
                <p><strong>Valor:</strong> R$ ${pedido.valor},00</p>
                <p><strong>Status:</strong> ${pedido.status}</p>
            </div>
            `;
        })
        caixaResultado.innerHTML = htmlPedidos;
    }
}
