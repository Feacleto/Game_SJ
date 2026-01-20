const board = document.getElementById('board');
const diceImg = document.getElementById('dice-img');
const resultMsg = document.getElementById('result-msg');
const turnDisplay = document.getElementById('turn-display');
const overlay = document.getElementById('overlay');

/* ==========================
   🎵 ÁUDIOS
========================== */
const sDado = new Audio('Dado_Girando.mp3');
const sClique = new Audio('Click_Sound.mp3');
const sErro = new Audio('Erro_Som.mp3');
const sWin = new Audio('Win_Sound.mp3');
const bgMusic = new Audio('MusicGame_Background.mp3');

bgMusic.loop = true;
bgMusic.volume = 0.3;
sDado.volume = 0.8;
sClique.volume = 0.8;
sErro.volume = 0.8;
sWin.volume = 1;

/* ==========================
   🎲 CONFIGURAÇÃO
========================== */
const totalCasas = 20;
const colunas = 5;

let vezDe = 0;
let jogoAtivo = true;
let musicaIniciada = false;

let jogadores = [
    { id: 1, pos: 0, img: 'player1.png', class: 'p1' },
    { id: 2, pos: 0, img: 'player2.png', class: 'p2' },
    { id: 3, pos: 0, img: 'player3.png', class: 'p3' }
];

const perguntas = [
    { q: "O que devemos fazer com o lixo?", o: ["Reciclar", "Jogar no rio", "Queimar"], r: 0 },
    { q: "Qual recurso usamos para beber?", o: ["Óleo", "Água", "Refrigerante"], r: 1 },
    { q: "Qual a cor da reciclagem do papel?", o: ["Verde", "Azul", "Amarelo"], r: 1 },
    { q: "O que ajuda o planeta?", o: ["Desmatar", "Reflorestar", "Poluir"], r: 1 },
    { q: "Reutilizar garrafas é bom?", o: ["Sim", "Não", "Tanto faz"], r: 0 }
];

/* ==========================
   🧱 CRIA TABULEIRO
========================== */
function criarTrilha() {
    board.innerHTML = "";
    let contador = 0;
    const linhas = Math.ceil(totalCasas / colunas);

    for (let l = 0; l < linhas; l++) {
        const row = document.createElement('div');
        row.classList.add('row');
        if (l % 2 !== 0) row.classList.add('reverse');

        for (let c = 0; c < colunas && contador < totalCasas; c++) {
            const tile = document.createElement('div');
            tile.classList.add('tile');
            tile.id = `t-${contador}`;

            if (contador === 0) {
                tile.innerText = "INÍCIO";
                tile.classList.add('special-tile');
            } else if (contador === totalCasas - 1) {
                tile.innerText = "FIM";
                tile.classList.add('special-tile');
            } else {
                tile.innerText = contador;
            }

            row.appendChild(tile);
            contador++;
        }

        board.appendChild(row);
    }

    atualizarPosicoes();
}

/* ==========================
   👣 ATUALIZA PEÇAS
========================== */
function atualizarPosicoes() {
    document.querySelectorAll('.p-icon').forEach(e => e.remove());

    jogadores.forEach(j => {
        const tile = document.getElementById(`t-${j.pos}`);
        const img = document.createElement('img');
        img.src = j.img;
        img.classList.add('p-icon', j.class);
        tile.appendChild(img);
    });
}

/* ==========================
   🎲 DADO
========================== */
function rodarDado() {
    if (!jogoAtivo || overlay.style.display === 'flex') return;

    // inicia música APENAS após primeira interação
    if (!musicaIniciada) {
        bgMusic.play().catch(() => {});
        musicaIniciada = true;
    }

    sDado.currentTime = 0;
    sDado.play();

    diceImg.classList.add('rolling');
    resultMsg.innerText = "Girando...";

    setTimeout(() => {
        diceImg.classList.remove('rolling');
        const valor = Math.floor(Math.random() * 6) + 1;
        resultMsg.innerHTML = `Caiu: <span class="num-destaque">${valor}</span>`;
        mover(valor);
    }, 900);
}

/* ==========================
   🚶 MOVIMENTO
========================== */
function mover(passos) {
    const j = jogadores[vezDe];
    const posAnterior = j.pos;
    j.pos += passos;

    if (j.pos >= totalCasas - 1) {
        j.pos = totalCasas - 1;
        atualizarPosicoes();
        ganhou(j.id);
        return;
    }

    atualizarPosicoes();
    setTimeout(() => perguntar(posAnterior), 500);
}

/* ==========================
   ❓ PERGUNTAS
========================== */
function perguntar(posAnterior) {
    const p = perguntas[Math.floor(Math.random() * perguntas.length)];
    document.getElementById('question-text').innerText = p.q;
    const box = document.getElementById('options');
    box.innerHTML = "";
    overlay.style.display = 'flex';

    p.o.forEach((txt, i) => {
        const btn = document.createElement('button');
        btn.className = 'opt-btn';
        btn.innerText = txt;

        btn.onclick = () => {
            if (i === p.r) {
                sClique.currentTime = 0;
                sClique.play();
            } else {
                sErro.currentTime = 0;
                sErro.play();
                alert("Errado! Você voltou para a casa anterior.");
                jogadores[vezDe].pos = posAnterior;
                atualizarPosicoes();
            }

            overlay.style.display = 'none';
            proximo();
        };

        box.appendChild(btn);
    });
}

/* ==========================
   🔁 TURNO
========================== */
function proximo() {
    vezDe = (vezDe + 1) % jogadores.length;
    turnDisplay.innerText = `Vez do Jogador ${jogadores[vezDe].id}`;
}

/* ==========================
   🏆 VITÓRIA
========================== */
function ganhou(id) {
    jogoAtivo = false;

    bgMusic.pause();
    sWin.currentTime = 0;
    sWin.play();

    document.getElementById('win-overlay').style.display = 'flex';
    document.getElementById('win-message').innerText =
        `Jogador ${id} venceu a Corrida Ambiental!`;
}

criarTrilha();
