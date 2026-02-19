"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

const MULTIPLIERS = [4.0, 1.5, 0.5, 0.2, 0.2, 0.2, 0.5, 1.5, 4.0];
const ROWS = 8;

export default function PlinkoGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [isDropping, setIsDropping] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
  const [ballPos, setBallPos] = useState({ top: 0, left: 0, opacity: 0 });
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

  const handleDrop = async () => {
    if (!betAmount || betAmount <= 0) return alert("Enter a valid bet amount!");
    if (betAmount > balance)
      return alert("Insufficient coins! Top up your account.");

    setIsDropping(true);
    setResultMsg("");
    setBallPos({ top: 0, left: 0, opacity: 1 }); // إظهار الكرة في الأعلى

    // طلب النتيجة من السيرفر
    const { data, error } = await supabase.rpc("play_plinko_game", {
      bet_amount: Number(betAmount),
    });

    if (error) {
      alert(error.message);
      setIsDropping(false);
      return;
    }

    // بناء مسار الكرة (يمين = 1، يسار = -1) للوصول للخانة المحددة
    const targetSlot = data.slot_index;
    let path = Array(targetSlot)
      .fill(1)
      .concat(Array(ROWS - targetSlot).fill(-1));
    path.sort(() => Math.random() - 0.5); // خلط المسار لتبدو الحركة طبيعية

    let currentStep = 0;
    let currentX = 0;

    // أنيميشن سقوط الكرة
    const dropInterval = setInterval(() => {
      if (currentStep >= ROWS) {
        clearInterval(dropInterval);
        setIsDropping(false);
        setBalance(data.new_balance);

        if (data.multiplier >= 1.5) {
          setResultMsg(`🎉 WON ${data.winnings} COINS! (${data.multiplier}x)`);
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#ec4899", "#ffffff"],
          });
        } else {
          setResultMsg(
            `Dropped on ${data.multiplier}x. Lost ${Number(betAmount) - data.winnings} coins.`,
          );
        }

        // إخفاء الكرة بعد ثانية
        setTimeout(() => setBallPos((prev) => ({ ...prev, opacity: 0 })), 1500);
        return;
      }

      // حساب الحركة
      currentX += path[currentStep] * 22; // 22px حركة أفقية
      setBallPos({
        top: (currentStep + 1) * 35, // 35px نزول عمودي
        left: currentX,
        opacity: 1,
      });
      currentStep++;
    }, 250); // سرعة الحركة بين المسامير
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-pink-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#121214] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1a1a1e] px-4 py-2 rounded-full border border-pink-500/20 shadow-[0_0_15px_rgba(236,72,153,0.1)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-pink-400 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto p-6 mt-8">
        <div className="bg-[#121214] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/5 rounded-full blur-[100px] pointer-events-none"></div>

          <h1 className="text-4xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
            Mapalad <span className="text-pink-500">Plinko</span> 🔽
          </h1>
          <p className="text-gray-500 mb-8 text-xs uppercase tracking-widest">
            Drop the ball and multiply your coins
          </p>

          {/* مساحة بلينكو */}
          <div className="bg-[#050505] p-6 rounded-3xl border-2 border-[#1a1a1e] relative mb-6 min-h-[400px] flex flex-col items-center justify-end overflow-hidden">
            {/* المسامير (الخلفية الوهمية) */}
            <div className="absolute top-10 w-full h-[280px] flex flex-col items-center gap-[23px] opacity-30">
              {[...Array(ROWS)].map((_, r) => (
                <div key={r} className="flex gap-8">
                  {[...Array(r + 3)].map((_, i) => (
                    <div
                      key={i}
                      className="w-2 h-2 bg-white rounded-full shadow-[0_0_5px_white]"
                    ></div>
                  ))}
                </div>
              ))}
            </div>

            {/* الكرة المتحركة */}
            <div
              className="absolute w-6 h-6 bg-pink-500 rounded-full shadow-[0_0_15px_#ec4899,inset_0_0_10px_white] z-10 transition-all duration-200 ease-out"
              style={{
                top: `calc(40px + ${ballPos.top}px)`,
                transform: `translateX(calc(-50% + ${ballPos.left}px))`,
                left: "50%",
                opacity: ballPos.opacity,
              }}
            ></div>

            {/* المضاعفات بالأسفل */}
            <div className="flex justify-center gap-1 w-full relative z-20 mt-[300px]">
              {MULTIPLIERS.map((mult, i) => (
                <div
                  key={i}
                  className={`flex-1 py-3 rounded-lg text-xs font-black drop-shadow-lg transition-all ${mult >= 1.5 ? "bg-green-500 text-black" : mult === 0.5 ? "bg-yellow-500 text-black" : "bg-red-500 text-white"}`}
                >
                  {mult}x
                </div>
              ))}
            </div>
          </div>

          <div
            className={`h-8 mb-6 font-black text-sm md:text-lg tracking-wider uppercase ${resultMsg.includes("WON") ? "text-green-400" : "text-red-500"}`}
          >
            {resultMsg}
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
                disabled={isDropping}
                placeholder="Bet Amount"
                className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-pink-400 font-bold text-xl focus:outline-none focus:border-pink-500/50 transition-all disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleDrop}
              disabled={isDropping}
              className={`w-full sm:w-auto px-10 py-4 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isDropping ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-[0_0_30px_rgba(236,72,153,0.4)] hover:shadow-[0_0_50px_rgba(236,72,153,0.6)] transform hover:-translate-y-1"}`}
            >
              {isDropping ? "DROPPING..." : "DROP BALL"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
