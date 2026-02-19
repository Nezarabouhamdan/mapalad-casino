"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

const COLORS = [
  { name: "Red", hex: "#ef4444", shadow: "rgba(239,68,68,0.5)" },
  { name: "Blue", hex: "#3b82f6", shadow: "rgba(59,130,246,0.5)" },
  { name: "Green", hex: "#22c55e", shadow: "rgba(34,197,94,0.5)" },
  { name: "Yellow", hex: "#eab308", shadow: "rgba(234,179,8,0.5)" },
  { name: "White", hex: "#ffffff", shadow: "rgba(255,255,255,0.5)" },
  { name: "Pink", hex: "#ec4899", shadow: "rgba(236,72,153,0.5)" },
];

export default function ColorGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [dice, setDice] = useState(["White", "White", "White"]);
  const [isRolling, setIsRolling] = useState(false);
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

  const handlePlay = async () => {
    if (!selectedColor) return alert("Please select a color first!");
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setIsRolling(true);
    setResultMsg("");

    const rollInterval = setInterval(() => {
      setDice([
        COLORS[Math.floor(Math.random() * 6)].name,
        COLORS[Math.floor(Math.random() * 6)].name,
        COLORS[Math.floor(Math.random() * 6)].name,
      ]);
    }, 100);

    const { data, error } = await supabase.rpc("play_color_game", {
      bet_amount: Number(betAmount),
      chosen_color: selectedColor,
    });

    setTimeout(() => {
      clearInterval(rollInterval);
      setIsRolling(false);

      if (error) {
        alert(error.message);
      } else if (data) {
        setDice([data.die1, data.die2, data.die3]);
        setBalance(data.new_balance);

        if (data.winnings > 0) {
          setResultMsg(`🎉 YOU WON ${data.winnings} COINS! 🎉`);
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
            colors: ["#eab308", "#ffffff"],
          });
        } else {
          setResultMsg(`YOU LOST ${betAmount} COINS. TRY AGAIN!`);
        }
      }
    }, 1200);
  };

  const getHex = (colorName: string) =>
    COLORS.find((c) => c.name === colorName)?.hex;
  const getShadow = (colorName: string) =>
    COLORS.find((c) => c.name === colorName)?.shadow;

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-yellow-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#121214] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white uppercase tracking-widest text-xs font-bold flex items-center gap-2 transition"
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

      <div className="max-w-2xl mx-auto p-6 mt-10">
        <div className="bg-[#121214] p-10 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden text-center">
          {/* إضاءة خلفية داخل الكرت */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-[80px] pointer-events-none"></div>

          <h1 className="text-4xl font-black mb-2 tracking-tight text-white uppercase">
            Perya <span className="text-yellow-500">Color Game</span> 🎲
          </h1>
          <p className="text-gray-500 mb-10 text-sm uppercase tracking-widest">
            Pick a color, place your bet, and roll
          </p>

          {/* النرد */}
          <div className="flex justify-center gap-6 mb-12 relative z-10">
            {dice.map((d, i) => (
              <div
                key={i}
                className={`w-24 h-24 rounded-2xl shadow-2xl border-2 border-white/10 transition-all duration-100 flex items-center justify-center ${isRolling ? "animate-bounce scale-110" : ""}`}
                style={{
                  backgroundColor: getHex(d),
                  boxShadow: `0 0 30px ${getShadow(d)}`,
                }}
              >
                {/* إضاءة داخلية ليعطي شكل النرد */}
                <div className="w-full h-full rounded-2xl bg-gradient-to-br from-white/30 to-transparent"></div>
              </div>
            ))}
          </div>

          {/* النتيجة */}
          <div
            className={`h-8 mb-8 font-black text-xl tracking-wider uppercase ${resultMsg.includes("WON") ? "text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]" : "text-red-500"}`}
          >
            {resultMsg}
          </div>

          <div className="bg-[#1a1a1e] p-6 rounded-2xl border border-white/5 relative z-10">
            {/* الألوان */}
            <div className="mb-8 text-left">
              <label className="block text-xs font-bold text-gray-400 mb-4 uppercase tracking-widest">
                1. Select your lucky color
              </label>
              <div className="flex justify-between gap-3">
                {COLORS.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-14 h-14 rounded-full border-4 transition-all duration-300 transform hover:scale-110 ${selectedColor === c.name ? "border-yellow-500 scale-125 z-10" : "border-transparent opacity-50 hover:opacity-100"}`}
                    style={{
                      backgroundColor: c.hex,
                      boxShadow:
                        selectedColor === c.name
                          ? `0 0 20px ${c.shadow}`
                          : "none",
                    }}
                  ></button>
                ))}
              </div>
            </div>

            {/* الرهان */}
            <div className="mb-8 text-left">
              <label className="block text-xs font-bold text-gray-400 mb-4 uppercase tracking-widest">
                2. Enter Bet Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                  🪙
                </span>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(Number(e.target.value))}
                  placeholder="0"
                  className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-xl text-yellow-500 font-bold text-xl focus:outline-none focus:border-yellow-500/50 transition-all placeholder:text-gray-700"
                />
              </div>
            </div>

            {/* زر اللعب */}
            <button
              onClick={handlePlay}
              disabled={isRolling}
              className={`w-full py-5 rounded-xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isRolling ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-[0_0_30px_rgba(234,179,8,0.3)] hover:shadow-[0_0_40px_rgba(234,179,8,0.5)] transform hover:-translate-y-1"}`}
            >
              {isRolling ? "Rolling Dice..." : "Place Bet & Roll"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
