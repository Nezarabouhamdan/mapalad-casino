"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

const SYMBOLS = ["🍒", "🍋", "🔔", "💎", "7️⃣"];

export default function SlotsGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [reels, setReels] = useState(["7️⃣", "💎", "🍒"]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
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

  const handleSpin = async () => {
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setIsSpinning(true);
    setResultMsg("");

    // أنيميشن لف البكرات بسرعة
    const spinInterval = setInterval(() => {
      setReels([
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      ]);
    }, 100);

    // استدعاء السيرفر
    const { data, error } = await supabase.rpc("play_slots_game", {
      bet_amount: Number(betAmount),
    });

    // إيقاف البكرات على النتيجة الحقيقية
    setTimeout(() => {
      clearInterval(spinInterval);
      setIsSpinning(false);

      if (error) {
        alert(error.message);
      } else if (data) {
        setReels([data.reel1, data.reel2, data.reel3]);
        setBalance(data.new_balance);

        if (data.winnings > 0) {
          setResultMsg(`🎰 JACKPOT! YOU WON ${data.winnings} COINS! 🎰`);
          confetti({
            particleCount: 200,
            spread: 100,
            origin: { y: 0.5 },
            colors: ["#eab308", "#a855f7", "#ffffff"],
          });
        } else {
          setResultMsg(`No match. You lost ${betAmount} coins.`);
        }
      }
    }, 1500); // اللفة تاخذ ثانية ونص للمتعة
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-purple-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#121214] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1a1a1e] px-4 py-2 rounded-full border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-purple-400 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto p-6 mt-8">
        <div className="bg-[#121214] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden text-center">
          {/* إضاءة نيون بنفسجية */}
          <div className="absolute top-0 left-1/2 w-full h-64 bg-purple-600/10 rounded-full blur-[100px] -translate-x-1/2 pointer-events-none"></div>

          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
            Mapalad <span className="text-purple-500">Slots</span> 🎰
          </h1>
          <p className="text-gray-500 mb-10 text-xs md:text-sm uppercase tracking-widest">
            Match symbols to win the grand multiplier
          </p>

          {/* Paytable (جدول الأرباح) */}
          <div className="flex justify-center gap-4 mb-8 text-xs font-bold text-gray-400 uppercase tracking-widest">
            <span className="bg-white/5 px-3 py-1 rounded-full border border-white/5">
              3x 7️⃣ = 20x
            </span>
            <span className="bg-white/5 px-3 py-1 rounded-full border border-white/5">
              3x 💎 = 10x
            </span>
            <span className="bg-white/5 px-3 py-1 rounded-full border border-white/5">
              Any 2 = 2x
            </span>
          </div>

          {/* ماكينة السلوتس (البكرات) */}
          <div className="bg-gradient-to-b from-[#050505] to-[#1a1a1e] p-6 rounded-3xl border-4 border-[#2a2a35] shadow-[0_0_50px_rgba(0,0,0,0.8)_inset] mb-8 relative">
            {/* خط الفوز بالوسط */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.5)] -translate-y-1/2 z-0"></div>

            <div className="flex justify-center gap-4 relative z-10">
              {reels.map((symbol, i) => (
                <div
                  key={i}
                  className="w-24 h-32 md:w-32 md:h-40 bg-[#0a0a0c] rounded-2xl border-y-4 border-black flex items-center justify-center overflow-hidden shadow-2xl relative"
                >
                  <div
                    className={`text-6xl md:text-7xl drop-shadow-2xl transition-transform duration-75 ${isSpinning ? "translate-y-full blur-sm opacity-50" : "translate-y-0"}`}
                  >
                    {symbol}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* رسالة النتيجة */}
          <div
            className={`h-8 mb-8 font-black text-xl tracking-wider uppercase ${resultMsg.includes("WON") ? "text-purple-400 drop-shadow-[0_0_15px_rgba(168,85,247,0.8)] animate-pulse" : "text-gray-500"}`}
          >
            {resultMsg}
          </div>

          {/* لوحة التحكم */}
          <div className="bg-[#1a1a1e] p-6 md:p-8 rounded-3xl border border-white/5">
            <div className="flex flex-col md:flex-row gap-4 items-end">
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
                    placeholder="100"
                    className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-purple-400 font-bold text-xl focus:outline-none focus:border-purple-500/50 transition-all placeholder:text-gray-700"
                  />
                </div>
              </div>

              <button
                onClick={handleSpin}
                disabled={isSpinning}
                className={`w-full md:w-auto px-10 py-4 md:py-5 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isSpinning ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:shadow-[0_0_50px_rgba(168,85,247,0.6)] transform hover:-translate-y-1"}`}
              >
                {isSpinning ? "SPINNING..." : "SPIN REELS"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
