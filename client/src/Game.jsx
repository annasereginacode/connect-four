import { useEffect, useRef, useState } from "react";

export default function Game() {
  const [isLoaded, setIsLoaded] = useState(false);
  const canvasRef = useRef(null);
  const [currentMove, setCurrentMove] = useState(0);
  const [winner, setWinner] = useState(null);
  const blueIsNext = currentMove % 2 === 0; // if the current move is even number, so the next turn is 'Blue' (so xIsNext is true)
  
  //console.log(`blueIsNext = ${blueIsNext} currentMove = ${currentMove}`);


  const rows = 4;
  const cols = 4;
  const size = 400;
  const cellSize = size / cols;

  const palette = ["blue", "green"];

  // ✅ Initialize grid colors once
  const [colors, setColors] = useState(() =>
    Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => "black"
      )
    )
  );


  // ✅ Draw the board
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, size, size);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Draw grid square
        ctx.strokeRect(c * cellSize, r * cellSize, cellSize, cellSize);

        // Circle center
        const centerX = c * cellSize + cellSize / 2;
        const centerY = r * cellSize + cellSize / 2;

        // Draw filled circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, cellSize / 3, 0, 2 * Math.PI);
        ctx.fillStyle = colors[r][c];
        ctx.fill();
      }
    }
  }, [colors]);



  useEffect(() => {
    fetch('/data')
      .then(res => res.json())
      .then(data => {
        setColors(data.colors);
        setCurrentMove(data.currentMove);
        setIsLoaded(true);
        setWinner(data.winner);
      })
      .catch(err => {
        console.log("Error message: ", err);
        setIsLoaded(true);
      });
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return; // the first data is not loaded yet
    }

    fetch('/data', {
      method: 'POST',
      credentials: "include",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ colors, currentMove, winner })
    })
      .then(res => res.json())
      .then(data => {
        console.log("Data from client sent. Got a response from server!");

      });
  }, [colors, currentMove, winner]); // save when currentMove changes (in the current game design currentMove changes every time when history changes and even more)


  function resetGame() {
    setCurrentMove(0);
    setWinner(null);
    setColors(
        Array.from({ length: rows }, () =>
          Array.from({ length: cols }, () => "black"))
      );
  }


  function calculateWinner(board) {
    const lines = [
      // rows
      [[0,0],[0,1],[0,2],[0,3]],
      [[1,0],[1,1],[1,2],[1,3]],
      [[2,0],[2,1],[2,2],[2,3]],
      [[3,0],[3,1],[3,2],[3,3]],
  
      // columns
      [[0,0],[1,0],[2,0],[3,0]],
      [[0,1],[1,1],[2,1],[3,1]],
      [[0,2],[1,2],[2,2],[3,2]],
      [[0,3],[1,3],[2,3],[3,3]],
  
      // diagonals
      [[0,0],[1,1],[2,2],[3,3]],
      [[0,3],[1,2],[2,1],[3,0]],
    ];
  
    for (const line of lines) {
      const [[r1,c1],[r2,c2],[r3,c3],[r4,c4]] = line;
  
      if (
        board[r1][c1] &&
        board[r1][c1] !== "black" &&
        board[r1][c1] === board[r2][c2] &&
        board[r1][c1] === board[r3][c3] &&
        board[r1][c1] === board[r4][c4]
      ) {
        return board[r1][c1];
      }
    }
  
    return null;
  }

   

  // ✅ Handle click
const handleClick = (e) => {
  const canvas = canvasRef.current;
  const rect = canvas.getBoundingClientRect();

  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  const col = Math.floor(x / cellSize);
  const row = Math.floor(y / cellSize);

  if (row < 0 || row >= rows || col < 0 || col >= cols) return;

  // Optional: check if click is inside circle
  const centerX = col * cellSize + cellSize / 2;
  const centerY = row * cellSize + cellSize / 2;
  const dx = x - centerX;
  const dy = y - centerY;

  if (Math.sqrt(dx * dx + dy * dy) > cellSize / 3) return;

  //if (colors[row][col] !== 'black') return; // prevent overwriting

  let targetRow = -1;
  for (let r = rows - 1; r >= 0; r--) {
    if (colors[r][col] === 'black') {
        targetRow = r;
        break;
    }
  }

  

  if (targetRow === -1 || winner) return;

  const currentColor = palette[blueIsNext ? 0 : 1];
  
  const newColors = colors.map((r) => [...r]);
  newColors[targetRow][col] = currentColor;
  
  const foundWinner = calculateWinner(newColors);
  
  setColors(newColors);
  
  if (foundWinner) {
    setWinner(foundWinner);
    alert(`${foundWinner} wins!`);
  } else {
    setCurrentMove(prev => prev + 1);
  }

  

  // ✅ Change color 3 times with 1-second delay
//   for (let i = 0; i < 3; i++) {
//     setTimeout(() => {
//       setColors((prev) => {
//         const newColors = prev.map((r) => [...r]);

//         newColors[row][col] =
//           palette[Math.floor(Math.random() * palette.length)];

//         return newColors;
//       });
//     }, i * 1000); // 0ms, 1000ms, 2000ms
//   }
};

  return (
    <>
    <h2>{winner ? `${winner} wins!` : `${blueIsNext ? "Blue" : "Green"} turn`}</h2>
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      onClick={handleClick}
      style={{ border: "1px solid black" }}
    />
    <div><button className="reset-button" onClick={resetGame}>Reset</button></div>
    </>
  );
}