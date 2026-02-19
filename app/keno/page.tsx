"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

export default function KenoGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
  const router = useRouter();

  // أرقام اللوحة من 1 لـ 36
  const boardNumbers = Array.from({ length: 36 }, (_, i) => i + 1);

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

  const toggleNumber = (num: number) => {
    if (isDrawing) return;
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter((n) => n !== num));
    } else {
      if (selectedNumbers.length < 10) {
        setSelectedNumbers([...selectedNumbers, num]);
      }
    }
  };

  const autoPick = () => {
    if (isDrawing) return;
    let picks: number[] = [];
    while (picks.length < 10) {
      const r = Math.floor(Math.random() * 36) + 1;
      if (!picks.includes(r)) picks.push(r);
    }
    setSelectedNumbers(picks);
    setDrawnNumbers([]);
    setResultMsg("");
  };

  const clearPicks = () => {
    if (isDrawing) return;
    setSelectedNumbers([]);
    setDrawnNumbers([]);
    setResultMsg("");
  };

  const handlePlay = async () => {
    if (selectedNumbers.length !== 10)
      return alert("Please select exactly 10 numbers!");
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setIsDrawing(true);
    setDrawnNumbers([]);
    setResultMsg("Drawing numbers... 🎱");

    const { data, error } = await supabase.rpc("play_keno_game", {
      bet_amount: Number(betAmount),
      chosen_numbers: selectedNumbers,
    });

    if (error) {
      alert(error.message);
      setIsDrawing(false);
      return;
    }

    // أنيميشن سحب الأرقام واحد ورا الثاني للإثارة
    let currentDraw: number[] = [];
    let drawIndex = 0;

    const drawInterval = setInterval(() => {
      currentDraw.push(data.drawn_numbers[drawIndex]);
      setDrawnNumbers([...currentDraw]);
      drawIndex++;

      if (drawIndex >= 10) {
        clearInterval(drawInterval);
        setIsDrawing(false);
        setBalance(data.new_balance);

        if (data.multiplier > 0) {
          setResultMsg(
            `🎉 ${data.match_count} MATCHES! YOU WON ${data.winnings} COINS! (${data.multiplier}x)`,
          );
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.5 },
            colors: ["#c084fc", "#ffffff"],
          });
        } else {
          setResultMsg(
            `💥 ONLY ${data.match_count} MATCHES. YOU LOST ${betAmount} COINS.`,
          );
        }
      }
    }, 300); // يظهر رقم كل 0.3 ثانية
  };

  return (
    <div className="min-h-screen bg-[#0a0510] text-white selection:bg-fuchsia-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#120a1a] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-fuchsia-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1a0f25] px-4 py-2 rounded-full border border-fuchsia-500/20 shadow-[0_0_15px_rgba(217,70,239,0.1)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-fuchsia-500 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-6 mt-8 flex flex-col lg:flex-row gap-8">
        {/* شبكة الأرقام */}
        <div className="bg-[#120a1a] p-8 rounded-[2rem] border border-white/5 shadow-2xl flex-1 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-[100px] pointer-events-none"></div>

          <div className="flex justify-between items-center mb-6 relative z-10">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-white uppercase drop-shadow-lg">
                Mapalad <span className="text-fuchsia-500">Keno</span> 🎱
              </h1>
              <p className="text-gray-500 text-xs uppercase tracking-widest mt-1">
                Pick 10 numbers to play
              </p>
            </div>
            <div className="bg-[#1a0f25] px-4 py-2 rounded-xl border border-white/5 font-black text-fuchsia-400">
              {selectedNumbers.length} / 10
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-3 mb-6 relative z-10">
            {boardNumbers.map((num) => {
              const isSelected = selectedNumbers.includes(num);
              const isDrawn = drawnNumbers.includes(num);
              const isMatch = isSelected && isDrawn;

              let tileClass =
                "bg-[#1a0f25] border border-white/5 text-gray-400 hover:border-fuchsia-500/50 hover:bg-[#251535]";
              if (isSelected && !isDrawn)
                tileClass =
                  "bg-fuchsia-600/20 border-2 border-fuchsia-500 text-fuchsia-400 shadow-[0_0_15px_rgba(217,70,239,0.3)]";
              if (!isSelected && isDrawn)
                tileClass =
                  "bg-white/10 border-2 border-white/30 text-white opacity-50"; // رقم انسحب بس اللاعب ما اختاره
              if (isMatch)
                tileClass =
                  "bg-green-500 border-2 border-green-400 text-black shadow-[0_0_20px_rgba(34,197,94,0.6)] animate-pulse font-black scale-105"; // ضربة معلم!

              return (
                <button
                  key={num}
                  onClick={() => toggleNumber(num)}
                  disabled={isDrawing}
                  className={`aspect-square rounded-lg flex items-center justify-center text-lg sm:text-2xl font-bold transition-all duration-300 ${tileClass} ${isDrawing ? "cursor-not-allowed" : "cursor-pointer"}`}
                >
                  {num}
                </button>
              );
            })}
          </div>

          <div className="flex gap-4 relative z-10">
            <button
              onClick={autoPick}
              disabled={isDrawing}
              className="flex-1 bg-[#1a0f25] hover:bg-[#251535] border border-white/5 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition disabled:opacity-50 text-gray-300"
            >
              🎲 Auto Pick
            </button>
            <button
              onClick={clearPicks}
              disabled={isDrawing}
              className="flex-1 bg-[#1a0f25] hover:bg-[#251535] border border-white/5 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition disabled:opacity-50 text-gray-300"
            >
              🗑️ Clear
            </button>
          </div>
        </div>

        {/* لوحة التحكم والرهان */}
        <div className="bg-[#120a1a] p-8 rounded-[2rem] border border-white/5 shadow-2xl w-full lg:w-1/3 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-black mb-6 uppercase tracking-widest border-b border-white/5 pb-4">
              Payouts
            </h2>
            <div className="space-y-2 mb-8 text-sm font-bold tracking-widest uppercase">
              <div className="flex justify-between text-gray-500">
                <span>0-3 Hits</span> <span className="text-gray-600">0x</span>
              </div>
              <div className="flex justify-between text-fuchsia-200">
                <span>4 Hits</span> <span>0.5x</span>
              </div>
              <div className="flex justify-between text-fuchsia-300">
                <span>5 Hits</span> <span>2x</span>
              </div>
              <div className="flex justify-between text-fuchsia-400">
                <span>6 Hits</span> <span>5x</span>
              </div>
              <div className="flex justify-between text-fuchsia-500">
                <span>7 Hits</span> <span>20x</span>
              </div>
              <div className="flex justify-between text-green-400 drop-shadow-[0_0_5px_rgba(34,197,94,0.5)]">
                <span>8-10 Hits</span> <span>100x (JACKPOT)</span>
              </div>
            </div>

            <div
              className={`h-12 mb-6 font-black text-sm text-center flex items-center justify-center tracking-wider uppercase rounded-xl ${resultMsg.includes("WON") ? "bg-green-500/10 border border-green-500/30 text-green-400" : resultMsg.includes("LOST") ? "bg-red-500/10 border border-red-500/30 text-red-500" : "bg-[#1a0f25] border border-white/5 text-fuchsia-400 animate-pulse"}`}
            >
              {resultMsg || "WAITING FOR BET"}
            </div>

            <div className="mb-8">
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
                  disabled={isDrawing}
                  placeholder="100"
                  className="w-full pl-12 pr-4 py-4 bg-[#0a0510] border border-white/10 rounded-2xl text-fuchsia-400 font-bold text-xl focus:outline-none focus:border-fuchsia-500/50 transition-all disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handlePlay}
            disabled={isDrawing || selectedNumbers.length !== 10}
            className={`w-full py-5 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isDrawing || selectedNumbers.length !== 10 ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-[0_0_30px_rgba(217,70,239,0.4)] hover:shadow-[0_0_50px_rgba(217,70,239,0.6)] transform hover:-translate-y-1"}`}
          >
            {isDrawing ? "DRAWING..." : "BET & DRAW"}
          </button>
        </div>
      </div>
    </div>
  );
}
