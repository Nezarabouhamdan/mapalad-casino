"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

export default function CoinFlipGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [chosenSide, setChosenSide] = useState<"heads" | "tails" | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
  const [coinRotation, setCoinRotation] = useState(0);
  const [currentFace, setCurrentFace] = useState<"heads" | "tails">("heads");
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

  const handleFlip = async () => {
    if (!chosenSide) return alert("Please choose Heads or Tails!");
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setIsFlipping(true);
    setResultMsg("");

    // طلب النتيجة من السيرفر المبرمج للخسارة
    const { data, error } = await supabase.rpc("play_coin_flip", {
      bet_amount: Number(betAmount),
      chosen_side: chosenSide,
    });

    if (error) {
      alert(error.message);
      setIsFlipping(false);
      return;
    }

    // حساب عدد اللفات (نزود 5 لفات كاملة = 1800 درجة)
    // إذا النتيجة اختلفت عن الوجه الحالي، نزود 180 درجة عشان تنقلب
    const extraTurn = data.result_side !== currentFace ? 180 : 0;
    const newRotation = coinRotation + 1800 + extraTurn;

    setCoinRotation(newRotation);

    // ننتظر 3 ثواني (مدة دوران العملة)
    setTimeout(() => {
      setIsFlipping(false);
      setBalance(data.new_balance);
      setCurrentFace(data.result_side);

      if (data.winnings > 0) {
        setResultMsg(
          `🎉 IT'S ${data.result_side.toUpperCase()}! WON ${data.winnings} COINS!`,
        );
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.5 },
          colors: ["#eab308", "#ffffff"],
        });
      } else {
        setResultMsg(
          `💥 IT'S ${data.result_side.toUpperCase()}! YOU LOST ${betAmount} COINS.`,
        );
      }
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-yellow-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#121214] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1a1a1e] px-4 py-2 rounded-full border border-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.1)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-yellow-500 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto p-6 mt-8">
        <div className="bg-[#121214] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-[100px] pointer-events-none"></div>

          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
            Coin <span className="text-yellow-500">Flip</span> 🪙
          </h1>
          <p className="text-gray-500 mb-10 text-xs md:text-sm uppercase tracking-widest">
            Heads or Tails? Double your bet!
          </p>

          {/* العملة المتحركة (3D) */}
          <div className="relative w-48 h-48 mx-auto mb-12 perspective-[1000px]">
            <div
              className="w-full h-full relative transition-transform duration-[3000ms] ease-in-out transform-style-3d"
              style={{ transform: `rotateY(${coinRotation}deg)` }}
            >
              {/* وجه (Heads - طرة) */}
              <div className="absolute w-full h-full bg-gradient-to-br from-yellow-300 to-yellow-600 rounded-full border-[6px] border-yellow-700 flex flex-col items-center justify-center backface-hidden shadow-[0_0_30px_rgba(234,179,8,0.5)]">
                <span className="text-6xl drop-shadow-lg">👑</span>
                <span className="font-black text-yellow-900 mt-2 tracking-widest uppercase">
                  Heads
                </span>
              </div>

              {/* وجه (Tails - نقشة) */}
              <div
                className="absolute w-full h-full bg-gradient-to-br from-gray-300 to-gray-500 rounded-full border-[6px] border-gray-600 flex flex-col items-center justify-center backface-hidden shadow-[0_0_30px_rgba(156,163,175,0.5)]"
                style={{ transform: "rotateY(180deg)" }}
              >
                <span className="text-6xl drop-shadow-lg">🦅</span>
                <span className="font-black text-gray-900 mt-2 tracking-widest uppercase">
                  Tails
                </span>
              </div>
            </div>
          </div>

          <div
            className={`h-8 mb-6 font-black text-lg tracking-wider uppercase ${resultMsg.includes("WON") ? "text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]" : "text-red-500"}`}
          >
            {resultMsg}
          </div>

          {/* اختيار الوجه */}
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={() => setChosenSide("heads")}
              disabled={isFlipping}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenSide === "heads" ? "border-yellow-500 bg-yellow-500/10 text-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.3)]" : "border-white/10 text-gray-500 hover:border-yellow-500/50"}`}
            >
              👑 Heads
            </button>
            <button
              onClick={() => setChosenSide("tails")}
              disabled={isFlipping}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenSide === "tails" ? "border-gray-400 bg-gray-400/10 text-gray-300 shadow-[0_0_15px_rgba(156,163,175,0.3)]" : "border-white/10 text-gray-500 hover:border-gray-400/50"}`}
            >
              🦅 Tails
            </button>
          </div>

          {/* لوحة التحكم */}
          <div className="bg-[#1a1a1e] p-6 rounded-3xl border border-white/5 flex flex-col sm:flex-row gap-4">
            <div className="w-full relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                🪙
              </span>
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(Number(e.target.value))}
                disabled={isFlipping}
                placeholder="Bet Amount"
                className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-yellow-500 font-bold text-xl focus:outline-none focus:border-yellow-500/50 transition-all disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleFlip}
              disabled={isFlipping || !chosenSide}
              className={`w-full sm:w-auto px-10 py-4 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isFlipping || !chosenSide ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-[0_0_30px_rgba(234,179,8,0.4)] hover:shadow-[0_0_50px_rgba(234,179,8,0.6)] transform hover:-translate-y-1"}`}
            >
              {isFlipping ? "FLIPPING..." : "FLIP COIN"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
