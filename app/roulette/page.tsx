"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

// دالة لتوليد شريط ألوان عشوائي للروليت
const generateRouletteTrack = () => {
  const track = [];
  for (let i = 0; i < 100; i++) {
    const r = Math.random();
    if (r < 0.05)
      track.push({ color: "green", num: 0 }); // 5% أخضر
    else if (r < 0.52)
      track.push({ color: "red", num: Math.floor(Math.random() * 18) + 1 });
    else
      track.push({ color: "black", num: Math.floor(Math.random() * 18) + 1 });
  }
  return track;
};

export default function RouletteGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [chosenColor, setChosenColor] = useState<
    "red" | "black" | "green" | null
  >(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
  const [track, setTrack] = useState(generateRouletteTrack());
  const [offset, setOffset] = useState(0);
  const [transitionDur, setTransitionDur] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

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
    if (!chosenColor) return alert("Please select a color to bet on!");
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setIsSpinning(true);
    setResultMsg("");

    // تصفير الشريط قبل اللفة الجديدة
    setTransitionDur(0);
    setOffset(0);

    const { data, error } = await supabase.rpc("play_roulette_game", {
      bet_amount: Number(betAmount),
      bet_color: chosenColor,
    });

    if (error) {
      alert(error.message);
      setIsSpinning(false);
      return;
    }

    // زرع النتيجة الحقيقية في الصندوق رقم 75
    setTimeout(() => {
      const newTrack = [...track];
      newTrack[75] = { color: data.result_color, num: data.result_num };
      setTrack(newTrack);

      // حساب المسافة لليسار عشان يوقف عند الصندوق 75 بالوسط
      // عرض الصندوق 80px + فجوة 8px = 88px للصندوق الواحد
      const targetBoxIndex = 75;
      const boxWidth = 88;
      const trackCenter = (trackRef.current?.offsetWidth || 0) / 2;

      // إضافة حركة عشوائية بسيطة داخل نفس الصندوق عشان تبين حقيقية
      const randomInsideBox = Math.floor(Math.random() * 40) - 20;

      const targetOffset =
        targetBoxIndex * boxWidth -
        trackCenter +
        boxWidth / 2 +
        randomInsideBox;

      setTransitionDur(5); // 5 ثواني مدة اللفة
      setOffset(-targetOffset);

      // ننتظر 5 ثواني لين يوقف الشريط
      setTimeout(() => {
        setIsSpinning(false);
        setBalance(data.new_balance);

        if (data.winnings > 0) {
          setResultMsg(
            `🎉 LANDED ON ${data.result_color.toUpperCase()}! YOU WON ${data.winnings} COINS!`,
          );
          confetti({
            particleCount: 200,
            spread: 100,
            origin: { y: 0.5 },
            colors:
              data.result_color === "red"
                ? ["#ef4444", "#ffffff"]
                : data.result_color === "black"
                  ? ["#1f2937", "#ffffff"]
                  : ["#22c55e", "#ffffff"],
          });
        } else {
          setResultMsg(
            `💥 LANDED ON ${data.result_color.toUpperCase()}. YOU LOST ${betAmount} COINS.`,
          );
        }
      }, 5000);
    }, 50);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-teal-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#121214] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1a1a1e] px-4 py-2 rounded-full border border-teal-500/20 shadow-[0_0_15px_rgba(20,184,166,0.1)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-teal-400 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-6 mt-8">
        <div className="bg-[#121214] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-[100px] pointer-events-none"></div>

          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
            Mapalad <span className="text-teal-500">Roulette</span> 🎯
          </h1>
          <p className="text-gray-500 mb-10 text-xs md:text-sm uppercase tracking-widest">
            Spin the wheel to multiply your coins
          </p>

          {/* شريط الروليت السريع */}
          <div
            className="bg-[#050505] py-8 rounded-3xl border-4 border-[#1a1a1e] relative mb-10 shadow-[0_0_50px_rgba(0,0,0,0.8)_inset] overflow-hidden"
            ref={trackRef}
          >
            {/* المؤشر بالوسط اللي بيوقف عليه اللون */}
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-white z-20 shadow-[0_0_15px_white]"></div>
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[15px] border-t-white z-20"></div>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[15px] border-b-white z-20"></div>

            {/* الحاويات المتحركة */}
            <div
              className="flex gap-2"
              style={{
                transform: `translateX(${offset}px)`,
                transitionDuration: `${transitionDur}s`,
                transitionTimingFunction: "cubic-bezier(0.1, 0.7, 0.1, 1)", // سرعة تبدأ عالية وتبطأ بالنهاية
              }}
            >
              {track.map((box, i) => (
                <div
                  key={i}
                  className={`min-w-[80px] h-24 rounded-xl flex items-center justify-center text-3xl font-black border-2 border-white/10 shadow-lg shrink-0 ${
                    box.color === "red"
                      ? "bg-gradient-to-b from-red-500 to-red-700 shadow-[0_0_15px_rgba(239,68,68,0.3)]"
                      : box.color === "black"
                        ? "bg-gradient-to-b from-gray-700 to-gray-900 shadow-[0_0_15px_rgba(31,41,55,0.3)]"
                        : "bg-gradient-to-b from-green-400 to-green-600 shadow-[0_0_15px_rgba(34,197,94,0.3)]"
                  }`}
                >
                  <span className="drop-shadow-md text-white/90">
                    {box.num}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`h-8 mb-6 font-black text-lg tracking-wider uppercase ${resultMsg.includes("WON") ? "text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]" : "text-red-500"}`}
          >
            {resultMsg}
          </div>

          {/* أزرار الرهان الملونة */}
          <div className="flex flex-col md:flex-row justify-center gap-4 mb-8">
            <button
              onClick={() => setChosenColor("red")}
              disabled={isSpinning}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenColor === "red" ? "border-red-500 bg-red-500/20 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.4)]" : "border-white/10 text-gray-500 hover:border-red-500/50 hover:bg-red-500/10"}`}
            >
              🔴 Red (2x)
            </button>
            <button
              onClick={() => setChosenColor("green")}
              disabled={isSpinning}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenColor === "green" ? "border-green-500 bg-green-500/20 text-green-400 shadow-[0_0_20px_rgba(34,197,94,0.4)]" : "border-white/10 text-gray-500 hover:border-green-500/50 hover:bg-green-500/10"}`}
            >
              🟢 Green (14x)
            </button>
            <button
              onClick={() => setChosenColor("black")}
              disabled={isSpinning}
              className={`flex-1 py-4 rounded-2xl border-2 uppercase font-black tracking-widest transition-all ${chosenColor === "black" ? "border-gray-500 bg-gray-600/30 text-white shadow-[0_0_20px_rgba(75,85,99,0.4)]" : "border-white/10 text-gray-500 hover:border-gray-500/50 hover:bg-gray-700/30"}`}
            >
              ⚫ Black (2x)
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
                disabled={isSpinning}
                placeholder="Bet Amount"
                className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-teal-400 font-bold text-xl focus:outline-none focus:border-teal-500/50 transition-all disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleSpin}
              disabled={isSpinning || !chosenColor}
              className={`w-full sm:w-auto px-12 py-4 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isSpinning || !chosenColor ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-teal-500 to-emerald-600 text-black shadow-[0_0_30px_rgba(20,184,166,0.4)] hover:shadow-[0_0_50px_rgba(20,184,166,0.6)] transform hover:-translate-y-1"}`}
            >
              {isSpinning ? "SPINNING..." : "SPIN ROULETTE"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
