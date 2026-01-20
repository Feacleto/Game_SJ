const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const winLine = document.getElementById('win-line');
const overlay = document.getElementById('overlay');
const modalText = document.getElementById('modal-text');
const modalImg = document.getElementById('modal-img');

// CONFIGURAÇÃO DE ÁUDIO
const somClique = new Audio('Click_Sound.mp3');
const somVitoria = new Audio('Win_Sound.mp3');
const musicaFundo = new Audio('MusicGame_Background.mp3');

// Configura a música de fundo para tocar repetidamente (loop)
musicaFundo.loop = true;
musicaFundo.volume = 0.5; // Volume em 50% para não abafar os outros sons

const imgSaudavel = 'saudavel.png'; 
const imgPoluido = 'poluido.png';

let turnoSaudavel = true;
let jogoAtivo = true;
let estadoDoJogo = ["", "", "", "", "", "", "", "", ""];
let tempoS = 120;
let tempoP = 120;
let cronometro;

const combinacoes = [
    { combo: [0, 1, 2], classe: 'hor-0' },
    { combo: [3, 4, 5], classe: 'hor-1' },
    { combo: [6, 7, 8], classe: 'hor-2' },
    { combo: [0, 3, 6], classe: 'ver-0' },
    { combo: [1, 4, 7], classe: 'ver-1' },
    { combo: [2, 5, 8], classe: 'ver-2' },
    { combo: [0, 4, 8], classe: 'diag-0' },
    { combo: [2, 4, 6], classe: 'diag-1' }
];

function iniciarCronometro() {
    clearInterval(cronometro);
    
    // Tenta tocar a música de fundo (alguns navegadores exigem um clique antes)
    musicaFundo.play().catch(e => console.log("Aguardando interação para tocar música"));

    cronometro = setInterval(() => {
        if (!jogoAtivo) return;
        if (turnoSaudavel) {
            tempoS--;
            atualizarDisplay('timer-saudavel', tempoS);
            if (tempoS <= 0) finalizarJogo("Tempo esgotado! Mundo Poluído venceu.", imgPoluido);
        } else {
            tempoP--;
            atualizarDisplay('timer-poluido', tempoP);
            if (tempoP <= 0) finalizarJogo("Tempo esgotado! Mundo Saudável venceu.", imgSaudavel);
        }
    }, 1000);
}

function atualizarDisplay(id, tempo) {
    const min = Math.floor(tempo / 60).toString().padStart(2, '0');
    const seg = (tempo % 60).toString().padStart(2, '0');
    document.getElementById(id).innerText = `${min}:${seg}`;
}

function cellClick(e) {
    const cell = e.target.closest('.cell');
    const index = cell.getAttribute('data-index');

    if (estadoDoJogo[index] !== "" || !jogoAtivo) return;

    // Toca o som de clique
    somClique.currentTime = 0; // Reinicia o som caso clique rápido
    somClique.play();

    estadoDoJogo[index] = turnoSaudavel ? "S" : "P";
    const img = document.createElement('img');
    img.src = turnoSaudavel ? imgSaudavel : imgPoluido;
    cell.appendChild(img);

    checarResultado();
}

function checarResultado() {
    let venceu = false;
    for (let c of combinacoes) {
        const [a, b, cIndex] = c.combo;
        if (estadoDoJogo[a] && estadoDoJogo[a] === estadoDoJogo[b] && estadoDoJogo[a] === estadoDoJogo[cIndex]) {
            venceu = true;
            winLine.className = `win-line ${c.classe}`;
            winLine.style.display = 'block';
            break;
        }
    }

    if (venceu) {
        const msg = turnoSaudavel ? "O Mundo Saudável venceu! 🌱" : "O Mundo Poluído venceu! 🏭";
        const img = turnoSaudavel ? imgSaudavel : imgPoluido;
        somVitoria.play(); // Toca o som de vitória
        finalizarJogo(msg, img);
    } else if (!estadoDoJogo.includes("")) {
        finalizarJogo("Empate! O planeta precisa de atenção.", "");
    } else {
        turnoSaudavel = !turnoSaudavel;
        statusText.innerText = turnoSaudavel ? "Vez do Mundo Saudável" : "Vez do Mundo Poluído";
        document.getElementById('box-saudavel').classList.toggle('active');
        document.getElementById('box-poluido').classList.toggle('active');
    }
}

function finalizarJogo(msg, imgSrc) {
    jogoAtivo = false;
    clearInterval(cronometro);
    musicaFundo.pause(); // Pausa a música de fundo no fim do jogo

    setTimeout(() => {
        modalText.innerText = msg;
        if(imgSrc) {
            modalImg.src = imgSrc;
            modalImg.style.display = 'inline-block';
        } else {
            modalImg.style.display = 'none';
        }
        overlay.style.display = 'flex';
    }, 500);
}

function reiniciarJogo() {
    // --- PARTE NOVA: PARAR OS SONS ---
    somVitoria.pause();          // Pausa o som de vitória imediatamente
    somVitoria.currentTime = 0;   // Reseta o som para o início
    musicaFundo.pause();         // Pausa a música de fundo
    musicaFundo.currentTime = 0;  // Reseta a música de fundo
    // --------------------------------

    tempoS = 120; tempoP = 120;
    turnoSaudavel = true; jogoAtivo = true;
    estadoDoJogo = ["", "", "", "", "", "", "", "", ""];
    
    atualizarDisplay('timer-saudavel', 120);
    atualizarDisplay('timer-poluido', 120);
    statusText.innerText = "Vez do Mundo Saudável";
    
    winLine.style.display = 'none';
    overlay.style.display = 'none';
    cells.forEach(c => c.innerHTML = "");
    
    document.getElementById('box-saudavel').className = 'player-box active';
    document.getElementById('box-poluido').className = 'player-box';
    
    iniciarCronometro(); // Isso fará a música de fundo dar play novamente
}

document.getElementById('reset-btn').addEventListener('click', reiniciarJogo);
cells.forEach(cell => cell.addEventListener('click', cellClick));

// O jogo começa quando o usuário interage pela primeira vez
iniciarCronometro();