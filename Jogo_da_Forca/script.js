const wordDisplay = document.getElementById('word-display');
const hintText = document.getElementById('hint-text');
const keyboard = document.getElementById('keyboard');
const treeImg = document.getElementById('tree-image');
const overlay = document.getElementById('overlay');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');

// CONFIGURAÇÃO DOS SONS
const somClique = new Audio('Click_Sound.mp3');
const somVitoria = new Audio('Win_Sound.mp3');
const musicaFundo = new Audio('MusicGame_Background.mp3');
const somFolha = new Audio('Folha_Caindo.mp3');
const somGalho = new Audio('Galho_Quebrando.mp3');
const somQueda = new Audio('Arvore_Caindo.mp3');

musicaFundo.loop = true;
musicaFundo.volume = 0.3;

const perguntas = [
    { p: "PLASTICO", d: "Vilão dos oceanos que demora séculos para sumir." },
    { p: "RECICLAR", d: "Ação de transformar resíduos em novos produtos." },
    { p: "AMAZONIA", d: "A maior floresta tropical do mundo." },
    { p: "OCEANO", d: "Destino final de toneladas de lixo plástico anualmente." },
    { p: "OZONIO", d: "Camada que protege a Terra dos raios UV." },
    { p: "EXTINCAO", d: "O que acontece quando o último animal de uma espécie morre." },
    { p: "RECICLAR", d: "O que devemos fazer com o lixo para ajudar a natureza?" },
    { p: "AGUA", d: "Recurso natural que usamos para beber, banhar e cozinhar." },
    { p: "APAGAR", d: "Atitude que economiza energia ao sair de um quarto." },
    { p: "REUTILIZAR", d: "Ação de usar novamente um objeto como garrafas e caixas." },
    { p: "SUSTENTABILIDADE", d: "Uso de recursos naturais sem prejudicar o futuro." },
    { p: "REFLORESTAMENTO", d: "Prática de plantar árvores em áreas desmatadas." }
];

let palavraAtual, acertos, erros, jogoAtivo;

function iniciarJogo() {
    overlay.style.display = 'none';
    erros = 0;
    acertos = [];
    jogoAtivo = true;

    const sorteio = perguntas[Math.floor(Math.random() * perguntas.length)];
    palavraAtual = sorteio.p;
    hintText.innerText = sorteio.d;

    treeImg.src = "fase0.png";
    musicaFundo.play().catch(() => {});
    
    atualizarPalavra();
    gerarTeclado();
}

function atualizarPalavra() {
    let display = "";
    for (let letra of palavraAtual) {
        display += acertos.includes(letra) ? letra : "_";
        display += " ";
    }
    wordDisplay.innerText = display;

    if (!display.includes("_")) finalizar(true);
}

function gerarTeclado() {
    keyboard.innerHTML = "";
    const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    letras.split("").forEach(l => {
        const btn = document.createElement("button");
        btn.innerText = l;
        btn.classList.add("key");
        btn.onclick = () => verificarLetra(l, btn);
        keyboard.appendChild(btn);
    });
}

function verificarLetra(l, btn) {
    if (!jogoAtivo) return;
    btn.disabled = true;

    if (palavraAtual.includes(l)) {
        acertos.push(l);
        somClique.play();
        atualizarPalavra();
    } else {
        erros++;
        processarErro();
    }
}

function processarErro() {
    if (erros === 1) {
        treeImg.src = "fase1.png";
        somFolha.play();
    } else if (erros === 2) {
        somGalho.play();
        // Pequeno tremor visual na imagem para indicar o erro intermediário
        treeImg.style.transform = "translateX(5px)";
        setTimeout(() => treeImg.style.transform = "translateX(0)", 100);
    } else if (erros === 3) {
        treeImg.src = "fase2.png";
        somQueda.play();
        finalizar(false);
    }
}

function finalizar(venceu) {
    jogoAtivo = false;
    musicaFundo.pause();
    
    setTimeout(() => {
        overlay.style.display = 'flex';
        if (venceu) {
            somVitoria.play();
            modalTitle.innerText = "Parabéns! 🌱";
            modalMessage.innerText = "Você protegeu a árvore! A resposta era: " + palavraAtual;
        } else {
            modalTitle.innerText = "Fim de Jogo 🪓";
            modalMessage.innerText = "A árvore caiu. A resposta era: " + palavraAtual;
        }
    }, 600);
}

iniciarJogo();