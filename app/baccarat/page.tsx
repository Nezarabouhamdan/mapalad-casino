"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

export default function BaccaratGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [chosenSide, setChosenSide] = useState<
    "player" | "banker" | "tie" | null
  >(null);
  const [isDealing, setIsDealing] = useState(false);
  const [resultMsg, setResultMsg] = useState("");

  // 0 means card is face down
  const [cards, setCards] = useState({ p1: 0, p2: 0, b1: 0, b2: 0 });
  const [scores, setScores] = useState({ player: 0, banker: 0 });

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
    const color = suit === "♥" || suit === "♦" ? "text-red-600" : "text-black";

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
    if (!chosenSide)
      return alert("Please place your bet on Player, Banker, or Tie!");
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setIsDealing(true);
    setResultMsg("");
    setCards({ p1: 0, p2: 0, b1: 0, b2: 0 });
    setScores({ player: 0, banker: 0 });

    const { data, error } = await supabase.rpc("play_baccarat_game", {
      bet_amount: Number(betAmount),
      chosen_side: chosenSide,
    });

    if (error) {
      alert(error.message);
      setIsDealing(false);
      return;
    }

    // Animation sequence
    setTimeout(() => setCards((prev) => ({ ...prev, p1: data.p1 })), 400);
    setTimeout(() => setCards((prev) => ({ ...prev, b1: data.b1 })), 800);
    setTimeout(() => setCards((prev) => ({ ...prev, p2: data.p2 })), 1200);

    setTimeout(() => {
      setCards((prev) => ({ ...prev, b2: data.b2 }));
      setScores({
        player: (data.p1 + data.p2) % 10,
        banker: (data.b1 + data.b2) % 10,
      });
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
          colors: ["#3b82f6", "#ef4444", "#eab308"],
        });
      } else {
        setResultMsg(
          `💥 ${data.result_side.toUpperCase()} WINS! YOU LOST ${betAmount} COINS.`,
        );
      }
    }, 1600);
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white selection:bg-blue-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#12122a] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-blue-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1a1a3a] px-4 py-2 rounded-full border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-blue-400 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-6 mt-8">
        <div className="bg-[#12122a] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden text-center">
          <div className="absolute top-0 left-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] -translate-x-1/2 pointer-events-none"></div>

          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
            Mapalad <span className="text-blue-500">Baccarat</span> 🃏
          </h1>
          <p className="text-gray-500 mb-10 text-xs md:text-sm uppercase tracking-widest">
            Closest to 9 wins the pot
          </p>

          {/* Baccarat Table */}
          <div className="bg-[#0b1120] p-6 md:p-10 rounded-3xl border-4 border-[#1e293b] relative mb-10 shadow-[0_0_50px_rgba(0,0,0,0.8)_inset]">
            <div className="flex flex-col md:flex-row justify-between items-center gap-10">
              {/* Player Side */}
              <div className="flex flex-col items-center flex-1">
                <div className="bg-blue-500/20 text-blue-400 px-6 py-2 rounded-full font-black text-xl mb-6 tracking-widest uppercase border border-blue-500/30">
                  Player{" "}
                  {scores.player > 0 && (
                    <span className="text-white ml-2 bg-blue-600 px-2 rounded">
                      {scores.player}
                    </span>
                  )}
                </div>
                <div className="flex gap-2 md:gap-4">
                  <div
                    className={`w-20 h-28 md:w-28 md:h-40 rounded-xl flex items-center justify-center text-3xl md:text-5xl shadow-2xl transition-all duration-500 transform ${cards.p1 !== 0 ? "bg-white rotate-y-180" : 'bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")] bg-slate-800 border-2 border-white/20'}`}
                  >
                    {cards.p1 !== 0 ? getCardDisplay(cards.p1) : "🂠"}
                  </div>
                  <div
                    className={`w-20 h-28 md:w-28 md:h-40 rounded-xl flex items-center justify-center text-3xl md:text-5xl shadow-2xl transition-all duration-500 transform ${cards.p2 !== 0 ? "bg-white rotate-y-180" : 'bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")] bg-slate-800 border-2 border-white/20'}`}
                  >
                    {cards.p2 !== 0 ? getCardDisplay(cards.p2) : "🂠"}
                  </div>
                </div>
              </div>

              {/* VS Line */}
              <div className="w-px h-32 bg-gradient-to-b from-transparent via-white/20 to-transparent hidden md:block"></div>

              {/* Banker Side */}
              <div className="flex flex-col items-center flex-1">
                <div className="bg-red-500/20 text-red-400 px-6 py-2 rounded-full font-black text-xl mb-6 tracking-widest uppercase border border-red-500/30">
                  Banker{" "}
                  {scores.banker > 0 && (
                    <span className="text-white ml-2 bg-red-600 px-2 rounded">
                      {scores.banker}
                    </span>
                  )}
                </div>
                <div className="flex gap-2 md:gap-4">
                  <div
                    className={`w-20 h-28 md:w-28 md:h-40 rounded-xl flex items-center justify-center text-3xl md:text-5xl shadow-2xl transition-all duration-500 transform ${cards.b1 !== 0 ? "bg-white rotate-y-180" : 'bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")] bg-slate-800 border-2 border-white/20'}`}
                  >
                    {cards.b1 !== 0 ? getCardDisplay(cards.b1) : "🂠"}
                  </div>
                  <div
                    className={`w-20 h-28 md:w-28 md:h-40 rounded-xl flex items-center justify-center text-3xl md:text-5xl shadow-2xl transition-all duration-500 transform ${cards.b2 !== 0 ? "bg-white rotate-y-180" : 'bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")] bg-slate-800 border-2 border-white/20'}`}
                  >
                    {cards.b2 !== 0 ? getCardDisplay(cards.b2) : "🂠"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`h-8 mb-6 font-black text-lg tracking-wider uppercase ${resultMsg.includes("WON") ? "text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]" : "text-red-500"}`}
          >
            {resultMsg}
          </div>

          {/* Betting Buttons */}
          <div className="flex flex-col md:flex-row justify-center gap-4 mb-8">
            <button
              onClick={() => setChosenSide("player")}
              disabled={isDealing}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenSide === "player" ? "border-blue-500 bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)]" : "border-white/10 text-gray-500 hover:border-blue-500/50"}`}
            >
              👤 Player (2x)
            </button>
            <button
              onClick={() => setChosenSide("tie")}
              disabled={isDealing}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenSide === "tie" ? "border-green-500 bg-green-500/10 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.3)]" : "border-white/10 text-gray-500 hover:border-green-500/50"}`}
            >
              🤝 Tie (9x)
            </button>
            <button
              onClick={() => setChosenSide("banker")}
              disabled={isDealing}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenSide === "banker" ? "border-red-500 bg-red-500/10 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]" : "border-white/10 text-gray-500 hover:border-red-500/50"}`}
            >
              🏦 Banker (2x)
            </button>
          </div>

          {/* Controls */}
          <div className="bg-[#1a1a3a] p-6 rounded-3xl border border-white/5 flex flex-col sm:flex-row gap-4">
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
                className="w-full pl-12 pr-4 py-4 bg-[#0a0a1a] border border-white/10 rounded-2xl text-blue-400 font-bold text-xl focus:outline-none focus:border-blue-500/50 transition-all disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleDeal}
              disabled={isDealing || !chosenSide}
              className={`w-full sm:w-auto px-12 py-4 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isDealing || !chosenSide ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:shadow-[0_0_50px_rgba(59,130,246,0.6)] transform hover:-translate-y-1"}`}
            >
              {isDealing ? "DEALING..." : "DEAL CARDS"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
