"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

export default function CryptoDiceGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [targetNum, setTargetNum] = useState<number>(50);
  const [isRollUnder, setIsRollUnder] = useState<boolean>(true);
  const [isRolling, setIsRolling] = useState(false);
  const [currentResult, setCurrentResult] = useState<number>(0);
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

  // حساب المضاعفات الوهمية اللي بتظهر للاعب
  const winChance = isRollUnder ? targetNum : 100 - targetNum;
  const multiplier = (99 / winChance).toFixed(2);
  const potentialWin = betAmount
    ? Math.floor(Number(betAmount) * Number(multiplier))
    : 0;

  const handleRoll = async () => {
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");
    if (targetNum <= 2 || targetNum >= 98)
      return alert("Target must be between 2 and 98.");

    setIsRolling(true);
    setResultMsg("");

    const { data, error } = await supabase.rpc("play_crypto_dice", {
      bet_amount: Number(betAmount),
      target_num: targetNum,
      is_roll_under: isRollUnder,
    });

    if (error) {
      alert(error.message);
      setIsRolling(false);
      return;
    }

    // أنيميشن الأرقام السريعة
    let rolls = 0;
    const rollInterval = setInterval(() => {
      setCurrentResult(Math.floor(Math.random() * 100));
      rolls++;
      if (rolls > 20) {
        clearInterval(rollInterval);
        setIsRolling(false);
        setCurrentResult(data.result_num);
        setBalance(data.new_balance);

        if (data.winnings > 0) {
          setResultMsg(
            `🎉 ROLLED ${data.result_num}! YOU WON ${data.winnings} COINS!`,
          );
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.5 },
            colors: ["#a855f7", "#ffffff"],
          });
        } else {
          setResultMsg(
            `💥 ROLLED ${data.result_num}. YOU LOST ${betAmount} COINS.`,
          );
        }
      }
    }, 50);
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
            <span className="text-purple-500 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto p-6 mt-8">
        <div className="bg-[#121214] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none"></div>

          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
            Crypto <span className="text-purple-500">Dice</span> 🎲
          </h1>
          <p className="text-gray-500 mb-10 text-xs md:text-sm uppercase tracking-widest">
            Adjust the slider and roll your luck
          </p>

          {/* شاشة النتيجة */}
          <div
            className={`h-40 md:h-48 bg-gradient-to-b from-[#050505] to-[#1a1a1e] rounded-3xl border-4 ${resultMsg.includes("WON") ? "border-green-500 shadow-[0_0_50px_rgba(34,197,94,0.5)_inset]" : resultMsg.includes("LOST") ? "border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.5)_inset]" : "border-[#2a2a35]"} mb-8 flex items-center justify-center transition-all duration-300 relative overflow-hidden`}
          >
            <div
              className={`text-8xl md:text-9xl font-black tracking-tighter ${resultMsg.includes("WON") ? "text-green-400" : resultMsg.includes("LOST") ? "text-red-500" : "text-white"}`}
            >
              {currentResult.toString().padStart(2, "0")}
            </div>
            {isRolling && (
              <div className="absolute bottom-4 text-purple-400 text-xs font-bold uppercase tracking-widest animate-pulse">
                Rolling...
              </div>
            )}
          </div>

          <div
            className={`h-8 mb-6 font-black text-lg tracking-wider uppercase ${resultMsg.includes("WON") ? "text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]" : "text-red-500"}`}
          >
            {resultMsg}
          </div>

          <div className="bg-[#1a1a1e] p-6 md:p-8 rounded-3xl border border-white/5">
            {/* إعدادات اللعبة (معلومات الفوز) */}
            <div className="grid grid-cols-3 gap-4 mb-8 bg-[#0a0a0c] p-4 rounded-2xl border border-white/5">
              <div>
                <div className="text-gray-500 text-[10px] uppercase tracking-widest mb-1">
                  Multiplier
                </div>
                <div className="font-bold text-lg">{multiplier}x</div>
              </div>
              <div className="border-x border-white/5">
                <div className="text-gray-500 text-[10px] uppercase tracking-widest mb-1">
                  Win Chance
                </div>
                <div className="font-bold text-lg text-purple-400">
                  {winChance}%
                </div>
              </div>
              <div>
                <div className="text-gray-500 text-[10px] uppercase tracking-widest mb-1">
                  Payout
                </div>
                <div className="font-bold text-lg text-green-400">
                  {potentialWin} 🪙
                </div>
              </div>
            </div>

            {/* شريط السحب (Slider) وتحديد الهدف */}
            <div className="mb-8">
              <div className="flex justify-between items-end mb-4">
                <button
                  onClick={() => setIsRollUnder(!isRollUnder)}
                  className="bg-purple-500/20 text-purple-400 border border-purple-500/50 px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-purple-500/30 transition-all"
                >
                  ROLL {isRollUnder ? "UNDER" : "OVER"}
                </button>
                <div className="text-3xl font-black">{targetNum}</div>
              </div>

              <input
                type="range"
                min="2"
                max="98"
                value={targetNum}
                onChange={(e) => setTargetNum(Number(e.target.value))}
                className="w-full h-3 bg-[#0a0a0c] rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* الرهان واللعب */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="w-full relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                  🪙
                </span>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(Number(e.target.value))}
                  disabled={isRolling}
                  placeholder="Bet Amount"
                  className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-purple-400 font-bold text-xl focus:outline-none focus:border-purple-500/50 transition-all disabled:opacity-50"
                />
              </div>
              <button
                onClick={handleRoll}
                disabled={isRolling}
                className={`w-full sm:w-auto px-10 py-4 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isRolling ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:shadow-[0_0_50px_rgba(168,85,247,0.6)] transform hover:-translate-y-1"}`}
              >
                {isRolling ? "ROLLING..." : "ROLL DICE"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
