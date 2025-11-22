// Tic Tac Toe offline (PvP y PvC con IA simple - minimax)
(() => {
  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('status');
  const btnRestart = document.getElementById('btnRestart');
  const scoreEl = document.getElementById('score');
  const modeRadios = document.getElementsByName('mode');
  const btnBackOnline = document.getElementById('btnBackOnline');

  const SIZE = 3;
  let board = Array(9).fill(null); // 0..8
  let current = 'X';
  let gameOver = false;
  let scores = { X: 0, O: 0 };
  let mode = 'pvc'; // pvc or pvp

  // Init UI
  function createBoardUI() {
    boardEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.index = i;
      cell.setAttribute('role','button');
      cell.addEventListener('click', onCellClick);
      boardEl.appendChild(cell);
    }
  }

  function render() {
    document.querySelectorAll('.cell').forEach(c => {
      const i = +c.dataset.index;
      c.textContent = board[i] || '';
      c.classList.toggle('disabled', !!board[i] || gameOver);
    });
    statusEl.textContent = gameOver ? 'Juego terminado' : `Turno: ${current}`;
    scoreEl.textContent = `X: ${scores.X} — O: ${scores.O}`;
  }

  function onCellClick(e) {
    if (gameOver) return;
    const i = +e.currentTarget.dataset.index;
    if (board[i]) return;
    makeMove(i, current);
    if (!gameOver && mode === 'pvc' && current === 'O') {
      // small delay for CPU
      setTimeout(() => {
        const aiMove = bestMove(board, 'O');
        if (aiMove != null) makeMove(aiMove, 'O');
      }, 250);
    }
  }

  function makeMove(i, player) {
    if (board[i] || gameOver) return;
    board[i] = player;
    // check win/draw
    const winner = checkWinner(board);
    if (winner) {
      gameOver = true;
      statusEl.textContent = `${winner} gana!`;
      scores[winner] = (scores[winner] || 0) + 1;
      saveScores();
    } else if (board.every(Boolean)) {
      gameOver = true;
      statusEl.textContent = 'Empate';
    } else {
      current = player === 'X' ? 'O' : 'X';
    }
    render();
  }

  // Win detection
  function checkWinner(b) {
    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (let [a,b1,c] of lines) {
      if (b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
    }
    return null;
  }

  // Simple minimax for TicTacToe (returns best index)
  function bestMove(position, player) {
    // If board empty, choose center or corner quickly
    if (position.every(v=>v===null)) {
      return 4; // start center
    }

    const opponent = player === 'X' ? 'O' : 'X';

    function minimax(pos, turn) {
      const winner = checkWinner(pos);
      if (winner === player) return { score: 10 };
      if (winner === opponent) return { score: -10 };
      if (pos.every(Boolean)) return { score: 0 };

      const moves = [];
      for (let i = 0; i < 9; i++) {
        if (!pos[i]) {
          const copy = pos.slice();
          copy[i] = turn;
          const result = minimax(copy, turn === 'X' ? 'O' : 'X');
          moves.push({ index: i, score: result.score });
        }
      }

      // maximize for 'player', minimize for opponent
      if (turn === player) {
        let best = moves[0];
        for (let m of moves) if (m.score > best.score) best = m;
        return best;
      } else {
        let best = moves[0];
        for (let m of moves) if (m.score < best.score) best = m;
        return best;
      }
    }

    const result = minimax(position, player);
    return result ? result.index : null;
  }

  function resetBoard() {
    board = Array(9).fill(null);
    current = 'X';
    gameOver = false;
    render();
  }

  // Local storage for scores and preferences
  function saveScores() {
    try { localStorage.setItem('ttt_scores', JSON.stringify(scores)); } catch(e){/*ignore*/}
  }
  function loadScores() {
    try {
      const s = JSON.parse(localStorage.getItem('ttt_scores'));
      if (s) scores = s;
    } catch(e){}
  }

  // Mode radio handler
  function updateModeFromUI() {
    for (const r of modeRadios) if (r.checked) mode = r.value;
  }

  // Back to site button (appears if we detect online)
  function updateOnlineButton() {
    if (navigator.onLine) {
      btnBackOnline.classList.remove('hidden');
    } else {
      btnBackOnline.classList.add('hidden');
    }
  }

  // Events
  btnRestart.addEventListener('click', () => {
    resetBoard();
  });

  for (const r of modeRadios) r.addEventListener('change', () => {
    updateModeFromUI();
    resetBoard();
  });

  btnBackOnline.addEventListener('click', () => {
    // simple: try to go to root index
    try { window.location.href = 'index.html'; } catch(e){}
  });

  // Keyboard shortcuts (optional)
  document.addEventListener('keydown', e => {
    if (e.key === 'r' || e.key === 'R') resetBoard();
    if (e.key === 'm' || e.key === 'M') {
      // toggle mode
      mode = mode === 'pvc' ? 'pvp' : 'pvc';
      for (const r of modeRadios) r.checked = (r.value === mode);
      resetBoard();
    }
  });

  // Init
  function init() {
    createBoardUI();
    loadScores();
    updateModeFromUI();
    updateOnlineButton();
    window.addEventListener('online', updateOnlineButton);
    window.addEventListener('offline', updateOnlineButton);
    render();
  }

  // run
  init();

})();
