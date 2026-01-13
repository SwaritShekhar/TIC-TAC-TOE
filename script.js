const mode = localStorage.getItem("mode");
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const canvas = document.getElementById("line");
const ctx = canvas.getContext("2d");

canvas.width = 360;
canvas.height = 360;

let board = Array(9).fill("");
let currentPlayer = "X";
let active = true;

const wins = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

cells.forEach(c => c.onclick = handleClick);

function handleClick(e){
  const i = e.target.dataset.i;
  if(board[i] || !active) return;

  makeMove(i, currentPlayer);

  if(checkWin(currentPlayer)) return endGame(currentPlayer);

  if(!board.includes("")){
    statusText.textContent = "Draw";
    active = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.textContent = `Player ${currentPlayer}'s Turn`;

  if(mode === "ai" && currentPlayer === "O"){
    setTimeout(aiMove, 300);
  }
}

function makeMove(i, player){
  board[i] = player;
  cells[i].textContent = player;
  cells[i].classList.add("pop");
}

function checkWin(player){
  for(let w of wins){
    if(w.every(i => board[i] === player)){
      drawLine(w);
      return true;
    }
  }
  return false;
}

function endGame(player){
  statusText.textContent = `${player} Wins`;
  active = false;
}

function drawLine(win){
  const pos = [
    [55,55],[180,55],[305,55],
    [55,180],[180,180],[305,180],
    [55,305],[180,305],[305,305]
  ];
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(...pos[win[0]]);
  ctx.lineTo(...pos[win[2]]);
  ctx.stroke();
}

/* ---------- UNBEATABLE AI ---------- */

function aiMove(){
  let best = -Infinity;
  let move;

  for(let i=0;i<9;i++){
    if(!board[i]){
      board[i] = "O";
      let score = minimax(board, 0, false);
      board[i] = "";
      if(score > best){
        best = score;
        move = i;
      }
    }
  }

  makeMove(move, "O");

  if(checkWin("O")) return endGame("O");

  currentPlayer = "X";
  statusText.textContent = "Player X's Turn";
}

function minimax(b, depth, isMax){
  if(checkStatic("O")) return 10 - depth;
  if(checkStatic("X")) return depth - 10;
  if(!b.includes("")) return 0;

  if(isMax){
    let best = -Infinity;
    for(let i=0;i<9;i++){
      if(!b[i]){
        b[i] = "O";
        best = Math.max(best, minimax(b, depth+1, false));
        b[i] = "";
      }
    }
    return best;
  } else {
    let best = Infinity;
    for(let i=0;i<9;i++){
      if(!b[i]){
        b[i] = "X";
        best = Math.min(best, minimax(b, depth+1, true));
        b[i] = "";
      }
    }
    return best;
  }
}

function checkStatic(p){
  return wins.some(w => w.every(i => board[i] === p));
}

function resetGame(){
  board.fill("");
  cells.forEach(c => c.textContent = "");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  active = true;
  currentPlayer = "X";
  statusText.textContent = "Player X's Turn";
}
