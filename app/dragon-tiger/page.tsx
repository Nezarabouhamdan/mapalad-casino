"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

export default function DragonTigerGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [chosenSide, setChosenSide] = useState<
    "dragon" | "tiger" | "tie" | null
  >(null);
  const [isDealing, setIsDealing] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
  const [cards, setCards] = useState({ dragon: 0, tiger: 0 }); // 0 يعني الورقة مقلوبة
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

  const getCardDisplay = (val: number) => {
    if (val === 0) return "🂠";
    const suits = ["♠", "♥", "♣", "♦"];
    const suit = suits[Math.floor(Math.random() * suits.length)];
    const color = suit === "♥" || suit === "♦" ? "text-red-500" : "text-black";
    let face = val.toString();
    if (val === 1) face = "A";
    if (val === 11) face = "J";
    if (val === 12) face = "Q";
    if (val === 13) face = "K";
    return (
      <span className={color}>
        {face}
        {suit}
      </span>
    );
  };

  const handleDeal = async () => {
    if (!chosenSide) return alert("Please choose Dragon, Tiger, or Tie!");
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setIsDealing(true);
    setResultMsg("");
    setCards({ dragon: 0, tiger: 0 }); // نرجع نقلب الورق

    // طلب النتيجة من السيرفر
    const { data, error } = await supabase.rpc("play_dragon_tiger", {
      bet_amount: Number(betAmount),
      chosen_side: chosenSide,
    });

    if (error) {
      alert(error.message);
      setIsDealing(false);
      return;
    }

    // حركة توزيع الورق: نفتح التنين أولاً، وبعدين النمر
    setTimeout(() => {
      setCards((prev) => ({ ...prev, dragon: data.dragon_card }));
    }, 600);

    setTimeout(() => {
      setCards((prev) => ({ ...prev, tiger: data.tiger_card }));
      setIsDealing(false);
      setBalance(data.new_balance);

      if (data.winnings > 0) {
        setResultMsg(
          `🎉 ${data.result_side.toUpperCase()} WINS! YOU WON ${data.winnings} COINS!`,
        );
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.5 },
          colors: ["#eab308", "#ef4444"],
        });
      } else {
        setResultMsg(
          `💥 ${data.result_side.toUpperCase()} WINS! YOU LOST ${betAmount} COINS.`,
        );
      }
    }, 1500);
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
            <span className="text-red-500 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 mt-8">
        <div className="bg-[#121214] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden text-center">
          <div className="absolute top-0 left-1/2 w-64 h-64 bg-red-500/10 rounded-full blur-[100px] -translate-x-1/2 pointer-events-none"></div>

          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
            Dragon <span className="text-red-500">Tiger</span> 🐉
          </h1>
          <p className="text-gray-500 mb-10 text-xs md:text-sm uppercase tracking-widest">
            The fastest card game in Asia
          </p>

          {/* طاولة اللعب */}
          <div className="bg-[#0b1110] p-8 rounded-3xl border-4 border-[#1a2522] relative mb-10 flex justify-between items-center shadow-[0_0_50px_rgba(0,0,0,0.8)_inset]">
            {/* جهة التنين */}
            <div className="flex flex-col items-center">
              <h2 className="text-red-500 font-black text-2xl mb-4 tracking-widest uppercase drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]">
                Dragon
              </h2>
              <div
                className={`w-24 h-36 md:w-32 md:h-48 rounded-xl flex items-center justify-center text-4xl md:text-6xl shadow-2xl transition-all duration-500 transform ${cards.dragon !== 0 ? "bg-white rotate-y-180" : 'bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")] bg-blue-900 border-2 border-white/20'}`}
              >
                {cards.dragon !== 0 ? getCardDisplay(cards.dragon) : "🂠"}
              </div>
            </div>

            {/* علامة VS */}
            <div className="text-yellow-500 font-black text-4xl italic opacity-50">
              VS
            </div>

            {/* جهة النمر */}
            <div className="flex flex-col items-center">
              <h2 className="text-yellow-500 font-black text-2xl mb-4 tracking-widest uppercase drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]">
                Tiger
              </h2>
              <div
                className={`w-24 h-36 md:w-32 md:h-48 rounded-xl flex items-center justify-center text-4xl md:text-6xl shadow-2xl transition-all duration-500 transform ${cards.tiger !== 0 ? "bg-white rotate-y-180" : 'bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")] bg-red-900 border-2 border-white/20'}`}
              >
                {cards.tiger !== 0 ? getCardDisplay(cards.tiger) : "🂠"}
              </div>
            </div>
          </div>

          <div
            className={`h-8 mb-6 font-black text-lg tracking-wider uppercase ${resultMsg.includes("WON") ? "text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]" : "text-red-500"}`}
          >
            {resultMsg}
          </div>

          {/* أزرار الرهان */}
          <div className="flex flex-col md:flex-row justify-center gap-4 mb-8">
            <button
              onClick={() => setChosenSide("dragon")}
              disabled={isDealing}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenSide === "dragon" ? "border-red-500 bg-red-500/10 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]" : "border-white/10 text-gray-500 hover:border-red-500/50"}`}
            >
              🐉 Dragon (2x)
            </button>
            <button
              onClick={() => setChosenSide("tie")}
              disabled={isDealing}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenSide === "tie" ? "border-green-500 bg-green-500/10 text-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]" : "border-white/10 text-gray-500 hover:border-green-500/50"}`}
            >
              🤝 Tie (10x)
            </button>
            <button
              onClick={() => setChosenSide("tiger")}
              disabled={isDealing}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenSide === "tiger" ? "border-yellow-500 bg-yellow-500/10 text-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.3)]" : "border-white/10 text-gray-500 hover:border-yellow-500/50"}`}
            >
              🐅 Tiger (2x)
            </button>
          </div>

          {/* لوحة التحكم وإدخال الرصيد */}
          <div className="bg-[#1a1a1e] p-6 rounded-3xl border border-white/5 flex flex-col sm:flex-row gap-4">
            <div className="w-full relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                🪙
              </span>
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(Number(e.target.value))}
                disabled={isDealing}
                placeholder="Bet Amount"
                className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-white font-bold text-xl focus:outline-none focus:border-red-500/50 transition-all disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleDeal}
              disabled={isDealing || !chosenSide}
              className={`w-full sm:w-auto px-10 py-4 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isDealing || !chosenSide ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-red-600 to-red-800 text-white shadow-[0_0_30px_rgba(239,68,68,0.4)] hover:shadow-[0_0_50px_rgba(239,68,68,0.6)] transform hover:-translate-y-1"}`}
            >
              {isDealing ? "DEALING..." : "PLACE BET"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
