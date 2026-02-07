

const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
const pairsEl = document.getElementById('pairs');
const timeEl = document.getElementById('timeLeft');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const resetBtn = document.getElementById('resetBtn');
const overlay = document.getElementById('countdownOverlay');

// Game configuration
const rows = 3; 
const cols = 6;
const totalPairs = 9;
const initialTime = 60; // seconds

// State
let firstCard = null;
let secondCard = null;
let busy = false;
let moves = 0;
let matchedPairs = 0;
let timeleft = initialTime;
let timerId = null;
let score = 0;
let highScore = 0;

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');

function onLoad() {
    var temp = localStorage.getItem('memoryHighScore');
    if (temp != null) {
        highScore = parseInt(temp);
    } else {
        highScore = 0;
    }
    highScoreEl.textContent = highScore;
}

function displayContent() {
    timeEl.textContent = timeleft;
    scoreEl.textContent = score;
}

onLoad();
displayContent();


var num1 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
function shuffle(num2) {
    for (let i = num2.length - 1; i > 0; i--) {

        var j = Math.floor(Math.random() * (i + 1));
        [num2[i], num2[j]] = [num2[j], num2[i]];


    }
    return num2;
}

function createCard(value) {
    let card = document.createElement('div');
    card.classList.add('card');
    const inner = document.createElement('div');
    inner.classList.add('inner');
    const front = document.createElement('div');
    front.classList.add('front');
    front.textContent = "";
    const back = document.createElement('div');
    back.classList.add('back');
    back.textContent = value;

    inner.appendChild(front)
    inner.appendChild(back)
    card.appendChild(inner);
    return card;

}

function displayValue(card) {

    if( busy == false) return;
    if (card === firstCard || card.classList.contains('matched')) return;

    card.classList.add('flipped');
    if (firstCard == null) {
        firstCard = card;
        return;
    }

    secondCard = card;
    moves++;
    movesEl.textContent = moves; //
    
    // Add pulse animation
    movesEl.classList.remove('pulse');
    void movesEl.offsetWidth; // trigger reflow
    movesEl.classList.add('pulse');

    var a = firstCard.querySelector('.back')
    var b = secondCard.querySelector('.back')

    if (a.textContent === b.textContent) {
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');
        matchedPairs++;
        
        // Score Logic: +10 Match Bonus
        score += 10;
        scoreEl.textContent = score;
        scoreEl.classList.remove('pulse');
        void scoreEl.offsetWidth;
        scoreEl.classList.add('pulse');

        if (matchedPairs == 9) {
             // Time Bonus: +1 point per second left
             score += timeleft;
             scoreEl.textContent = score;

             // Call endGame with win=true
            endGame(true);
        }
        firstCard = null;
        secondCard = null;
    }

    else {
        // Mismatch penalty: -1 (min 0)
        if(score > 0) score -= 1;
        scoreEl.textContent = score;

        // Add mismatch class for shake animation
        firstCard.classList.add('mismatch');
        secondCard.classList.add('mismatch');

        setTimeout(function(){
            firstCard.classList.remove('flipped', 'mismatch');
            secondCard.classList.remove('flipped', 'mismatch');
            firstCard=null;
            secondCard=null;
        }, 700)
    }

}

function endGame(won = false){
    clearInterval(timerId);
    busy = false;
    firstCard=null;
    secondCard=null;

    // Check High Score (Happens on Win OR Loss if score is high enough)
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('memoryHighScore', highScore);
        highScoreEl.textContent = highScore;
        highScoreEl.parentElement.classList.add('pulse');
        startFlowerRain(); // Trigger celebration
    }

    // Update Overlay Text
    if(won) {
        overlay.querySelector('h2').textContent = `You Won! Score: ${score}`;
    } else {
        overlay.querySelector('h2').textContent = `Game Over! Score: ${score}`;
    }

    // Show overlay
    overlay.classList.add('visible');
}

let rainInterval;
function startFlowerRain() {
    const flowers = ['🌸', '🌹', '🌺', '🌻', '🌼', '🌷', '💐', '💮'];
    if(rainInterval) clearInterval(rainInterval);
    
    rainInterval = setInterval(() => {
        const flower = document.createElement('div');
        flower.classList.add('flower');
        flower.textContent = flowers[Math.floor(Math.random() * flowers.length)];
        flower.style.left = Math.random() * 100 + 'vw';
        flower.style.animationDuration = Math.random() * 2 + 3 + 's'; // 3-5s fall
        flower.style.fontSize = Math.random() * 1.5 + 1.5 + 'rem';
        document.body.appendChild(flower);

        setTimeout(() => {
            flower.remove();
        }, 5000);
    }, 100);

    // Stop rain after 5 seconds to not be annoying
    setTimeout(() => {
        clearInterval(rainInterval);
    }, 5000);
}

function stopFlowerRain() {
    if(rainInterval) clearInterval(rainInterval);
    document.querySelectorAll('.flower').forEach(el => el.remove());
}

function startGame(){
    busy=true;
    timeleft=60;
    matchedPairs = 0;
    moves = 0;
    score = 0;
    movesEl.textContent = moves;
    scoreEl.textContent = score;
    timeEl.textContent = timeleft;
    overlay.classList.remove('visible'); // Hide overlay on start
    overlay.querySelector('h2').textContent = "Game Over"; // Reset text
    highScoreEl.parentElement.classList.remove('pulse'); // Reset animation
    stopFlowerRain(); // Clear flowers on new game

    // Reset board for restart
    createBoxGame();

    timerId= setInterval(function(){
        timeleft--;

        if(timeleft<=0){
            endGame();
        }
        displayContent();
    },1000)

}


function createBoxGame() {
    board.innerHTML = ``;
    const reshuflenumber = shuffle([...num1, ...num1]);
    console.log(reshuflenumber);

    reshuflenumber.forEach(value => {
        const card = createCard(value);
        console.log(card);

   board.appendChild(card);

        card.addEventListener('click', () => {
            displayValue(card)
        });
    });
}

// Initial board setup
createBoxGame(); 

startBtn.addEventListener('click', () => {
    if(timerId) clearInterval(timerId);
    startGame();
});
restartBtn.addEventListener('click', () => {
    if(timerId) clearInterval(timerId);
    startGame();
});
resetBtn.addEventListener('click', () => {
    location.reload(); 
});