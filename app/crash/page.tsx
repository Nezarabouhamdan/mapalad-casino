"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

export default function CrashGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [targetMultiplier, setTargetMultiplier] = useState<number | "">(2.0);
  const [currentMultiplier, setCurrentMultiplier] = useState(1.0);
  const [gameState, setGameState] = useState<
    "idle" | "flying" | "crashed" | "won"
  >("idle");
  const [resultMsg, setResultMsg] = useState("");
  const router = useRouter();

  // لحفظ الرقم النهائي عشان نوقف العداد عنده
  const finalCrashPoint = useRef(1.0);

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

  const handleStartFlight = async () => {
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (!targetMultiplier || targetMultiplier < 1.01)
      return alert("Target multiplier must be at least 1.01x");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setGameState("flying");
    setCurrentMultiplier(1.0);
    setResultMsg("");

    // طلب النتيجة من السيرفر (مخفية عن اللاعب)
    const { data, error } = await supabase.rpc("play_crash_game", {
      bet_amount: Number(betAmount),
      target_multiplier: Number(targetMultiplier),
    });

    if (error) {
      alert(error.message);
      setGameState("idle");
      return;
    }

    finalCrashPoint.current = data.crash_point;
    let currentVal = 1.0;

    // أنيميشن العداد (يبدأ بطيء ويسرع)
    const interval = setInterval(() => {
      currentVal += 0.01 + currentVal * 0.005; // تسارع تدريجي

      if (currentVal >= finalCrashPoint.current) {
        clearInterval(interval);
        setCurrentMultiplier(finalCrashPoint.current);
        setBalance(data.new_balance);

        if (data.winnings > 0) {
          setGameState("won");
          setResultMsg(`🎉 CASHED OUT! YOU WON ${data.winnings} COINS! 🎉`);
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.5 },
            colors: ["#22c55e", "#ffffff"],
          });
        } else {
          setGameState("crashed");
          setResultMsg(
            `💥 CRASHED AT ${finalCrashPoint.current}x! YOU LOST. 💥`,
          );
        }
      } else {
        setCurrentMultiplier(currentVal);
      }
    }, 50);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-red-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#121214] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1a1a1e] px-4 py-2 rounded-full border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-red-400 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto p-6 mt-8">
        <div className="bg-[#121214] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 rounded-full blur-[100px] pointer-events-none"></div>

          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
            Aviator <span className="text-red-500">Crash</span> 🚀
          </h1>
          <p className="text-gray-500 mb-8 text-xs md:text-sm uppercase tracking-widest">
            Set your target and escape before the crash!
          </p>

          {/* شاشة الطيران */}
          <div
            className={`h-64 bg-gradient-to-b from-[#050505] to-[#1a1a1e] rounded-3xl border-4 ${gameState === "crashed" ? "border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.5)_inset]" : gameState === "won" ? "border-green-500 shadow-[0_0_50px_rgba(34,197,94,0.5)_inset]" : "border-[#2a2a35]"} mb-8 relative flex flex-col items-center justify-center overflow-hidden transition-all duration-300`}
          >
            {/* أنيميشن النجوم في الخلفية */}
            <div
              className={`absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 ${gameState === "flying" ? "animate-[slideDown_1s_linear_infinite]" : ""}`}
            ></div>

            <div
              className={`text-7xl md:text-8xl font-black z-10 tracking-tighter transition-all ${gameState === "crashed" ? "text-red-500 scale-110" : gameState === "won" ? "text-green-400 scale-110" : "text-white"}`}
            >
              {currentMultiplier.toFixed(2)}x
            </div>

            {gameState === "flying" && (
              <div className="text-red-400 font-bold uppercase tracking-widest mt-4 animate-pulse z-10">
                🚀 Flying...
              </div>
            )}
            {gameState === "crashed" && (
              <div className="text-red-500 font-black uppercase tracking-widest mt-4 z-10 text-xl bg-red-500/20 px-4 py-1 rounded-full border border-red-500/50">
                💥 FLEW AWAY
              </div>
            )}
          </div>

          <div
            className={`h-8 mb-6 font-black text-lg tracking-wider uppercase ${gameState === "won" ? "text-green-400" : "text-red-500"}`}
          >
            {resultMsg}
          </div>

          {/* لوحة التحكم */}
          <div className="bg-[#1a1a1e] p-6 md:p-8 rounded-3xl border border-white/5 flex flex-col md:flex-row gap-6">
            <div className="w-full text-left">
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
                  disabled={gameState === "flying"}
                  placeholder="100"
                  className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-red-400 font-bold text-xl focus:outline-none focus:border-red-500/50 transition-all disabled:opacity-50"
                />
              </div>
            </div>

            <div className="w-full text-left">
              <label className="block text-xs font-bold text-gray-400 mb-3 uppercase tracking-widest">
                Target Multiplier
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                  🎯
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={targetMultiplier}
                  onChange={(e) => setTargetMultiplier(Number(e.target.value))}
                  disabled={gameState === "flying"}
                  placeholder="2.00"
                  className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-white font-bold text-xl focus:outline-none focus:border-red-500/50 transition-all disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleStartFlight}
            disabled={gameState === "flying"}
            className={`w-full mt-6 py-5 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${gameState === "flying" ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-[0_0_30px_rgba(239,68,68,0.4)] hover:shadow-[0_0_50px_rgba(239,68,68,0.6)] transform hover:-translate-y-1"}`}
          >
            {gameState === "flying" ? "FLIGHT IN PROGRESS..." : "START FLIGHT"}
          </button>
        </div>
      </div>
    </div>
  );
}
