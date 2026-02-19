"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

export default function MinesGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [gameState, setGameState] = useState<"idle" | "playing" | "ended">(
    "idle",
  );
  const [board, setBoard] = useState<{ revealed: boolean; content: string }[]>(
    Array(25).fill({ revealed: false, content: "" }),
  );
  const [resultMsg, setResultMsg] = useState("");

  // متغيرات للحفاظ على حالة اللعبة بدون ما تتأثر بإعادة التحديث (Re-renders)
  const dbResult = useRef({ is_win: false, winnings: 0 });
  const clicksCount = useRef(0);
  const bombClickTarget = useRef(0); // في أي ضغطة رح تطلع القنبلة؟

  const router = useRouter();

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return router.push("/login");
    const { data } = await supabase
      .from("profiles")
      .select("balance")
      .eq("id", session.user.id)
      .single();
    if (data) setBalance(data.balance);
  };

  const handleStartGame = async () => {
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setGameState("idle");
    setResultMsg("Starting...");

    // تصفير الشبكة
    setBoard(Array(25).fill({ revealed: false, content: "" }));
    clicksCount.current = 0;

    // طلب النتيجة من السيرفر
    const { data, error } = await supabase.rpc("play_mines_game", {
      bet_amount: Number(betAmount),
    });

    if (error) {
      alert(error.message);
      setResultMsg("");
      return;
    }

    dbResult.current = { is_win: data.is_win, winnings: data.winnings };

    // إذا كانت الجولة خاسرة، نحدد متى تنفجر القنبلة (في الضغطة الأولى، الثانية، أو الثالثة بشكل عشوائي عشان ما يشك)
    if (!data.is_win) {
      bombClickTarget.current = Math.floor(Math.random() * 3) + 1; // 1, 2, أو 3
    }

    setBalance(data.new_balance - data.winnings); // نخصم الرصيد مبدئياً بالواجهة
    setGameState("playing");
    setResultMsg("Find 3 Diamonds to WIN 2x! 💎");
  };

  const handleTileClick = (index: number) => {
    if (gameState !== "playing") return;
    if (board[index].revealed) return;

    clicksCount.current += 1;
    let newBoard = [...board];

    // حالة الخسارة (95% من الوقت)
    if (!dbResult.current.is_win) {
      if (clicksCount.current === bombClickTarget.current) {
        // بوم! تفجير القنبلة
        newBoard[index] = { revealed: true, content: "💣" };
        endGame(newBoard, false);
        return;
      } else {
        // ألماسة عشان نعطيه أمل كاذب
        newBoard[index] = { revealed: true, content: "💎" };
      }
    }
    // حالة الفوز النادرة (5% من الوقت)
    else {
      newBoard[index] = { revealed: true, content: "💎" };
      if (clicksCount.current === 3) {
        // يربح بعد 3 ألماسات
        endGame(newBoard, true);
        return;
      }
    }

    setBoard(newBoard);
  };

  const endGame = (currentBoard: any[], isWin: boolean) => {
    setGameState("ended");

    // كشف باقي الشبكة بشكل عشوائي للتأثير البصري
    let finalBoard = currentBoard.map((tile) => {
      if (tile.revealed) return tile;
      // نحط قنابل وألماس عشوائي في المربعات اللي ما فتحها
      return { revealed: true, content: Math.random() > 0.8 ? "💣" : "💎" };
    });

    setBoard(finalBoard);

    if (isWin) {
      setBalance((prev) => prev + dbResult.current.winnings);
      setResultMsg(`🎉 SAFE! YOU WON ${dbResult.current.winnings} COINS!`);
      confetti({
        particleCount: 200,
        spread: 90,
        origin: { y: 0.5 },
        colors: ["#10b981", "#ffffff"],
      });
    } else {
      setResultMsg(`💥 KABOOM! YOU HIT A MINE AND LOST ${betAmount} COINS.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-orange-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#121214] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1a1a1e] px-4 py-2 rounded-full border border-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.1)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-orange-500 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 mt-8 flex flex-col md:flex-row gap-8">
        {/* لوحة التحكم */}
        <div className="bg-[#121214] p-8 rounded-[2rem] border border-white/5 shadow-2xl w-full md:w-1/3 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-32 bg-orange-500/5 blur-[50px] pointer-events-none"></div>

          <div>
            <h1 className="text-3xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
              Mapalad <span className="text-orange-500">Mines</span> 💣
            </h1>
            <p className="text-gray-500 mb-8 text-xs uppercase tracking-widest">
              Find 3 diamonds to double your bet.
            </p>

            <div className="mb-6 relative z-10">
              <label className="block text-xs font-bold text-gray-400 mb-3 uppercase tracking-widest">
                Bet Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                  🪙
                </span>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(Number(e.target.value))}
                  disabled={gameState === "playing"}
                  placeholder="100"
                  className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-orange-500 font-bold text-xl focus:outline-none focus:border-orange-500/50 transition-all disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleStartGame}
            disabled={gameState === "playing"}
            className={`w-full py-5 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 relative z-10 ${gameState === "playing" ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-[0_0_30px_rgba(249,115,22,0.4)] hover:shadow-[0_0_50px_rgba(249,115,22,0.6)] transform hover:-translate-y-1"}`}
          >
            {gameState === "playing" ? "GAME IN PROGRESS" : "BET & PLAY"}
          </button>
        </div>

        {/* شبكة الألغام (Grid) */}
        <div className="bg-[#1a1a1e] p-6 md:p-10 rounded-[2rem] border border-white/5 shadow-2xl w-full md:w-2/3 flex flex-col items-center justify-center relative">
          <div
            className={`text-center font-black tracking-widest uppercase mb-6 h-6 ${gameState === "ended" ? (dbResult.current.is_win ? "text-green-400" : "text-red-500") : "text-orange-400 animate-pulse"}`}
          >
            {resultMsg || "WAITING FOR BET..."}
          </div>

          <div className="grid grid-cols-5 gap-2 md:gap-3 w-full max-w-[450px] aspect-square">
            {board.map((tile, index) => (
              <div
                key={index}
                onClick={() => handleTileClick(index)}
                className={`relative rounded-xl md:rounded-2xl transition-all duration-300 flex items-center justify-center text-3xl md:text-5xl cursor-pointer ${
                  tile.revealed
                    ? tile.content === "💣"
                      ? "bg-red-500/20 border-2 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] scale-95"
                      : "bg-green-500/10 border-2 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)] scale-95"
                    : "bg-[#2a2a35] border-b-4 border-[#121214] hover:bg-[#3f3f4e] hover:-translate-y-1"
                } ${gameState !== "playing" && !tile.revealed ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {/* تأثير الاهتزاز عند كشف اللغم */}
                <span
                  className={`transform transition-all ${tile.revealed ? "scale-100 opacity-100" : "scale-0 opacity-0"} ${tile.content === "💣" && gameState === "ended" ? "animate-bounce drop-shadow-[0_0_20px_red]" : "drop-shadow-[0_0_10px_#10b981]"}`}
                >
                  {tile.content}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
