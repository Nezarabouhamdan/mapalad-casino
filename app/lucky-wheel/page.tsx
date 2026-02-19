"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

const SEGMENTS = [
  { label: "0x", color: "#1f2937" }, // 0: Loss
  { label: "0.5x", color: "#8b5cf6" }, // 1: Purple
  { label: "0x", color: "#1f2937" }, // 2: Loss
  { label: "1.5x", color: "#3b82f6" }, // 3: Blue
  { label: "0x", color: "#1f2937" }, // 4: Loss
  { label: "2x", color: "#22c55e" }, // 5: Green
  { label: "0x", color: "#1f2937" }, // 6: Loss
  { label: "5x", color: "#eab308" }, // 7: Gold (Jackpot)
];

export default function LuckyWheelGame() {
  const [balance, setBalance] = useState(0);
  const [betAmount, setBetAmount] = useState<number | "">("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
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

    // طلب النتيجة من السيرفر
    const { data, error } = await supabase.rpc("play_lucky_wheel", {
      bet_amount: Number(betAmount),
    });

    if (error) {
      alert(error.message);
      setIsSpinning(false);
      return;
    }

    // حساب درجة الدوران: (360 - (الخانة * 45 درجة)) + 5 لفات كاملة (1800 درجة)
    const segmentAngle = 360 / SEGMENTS.length;
    // إضافة رقم عشوائي بسيط عشان ما توقف بالنص بالضبط دايماً
    const randomOffset = Math.floor(Math.random() * 30) - 15;
    const targetRotation =
      360 - data.segment_index * segmentAngle + 1800 + randomOffset;

    // نزود على الدوران الحالي عشان تلف لقدام دايماً
    const newRotation = rotation + targetRotation;
    setRotation(newRotation);

    // ننتظر العجلة تخلص لف (تأخذ 4 ثواني)
    setTimeout(() => {
      setIsSpinning(false);
      setBalance(data.new_balance);

      if (data.multiplier > 1) {
        setResultMsg(
          `🎉 BINGO! YOU WON ${data.winnings} COINS! (${data.multiplier}x)`,
        );
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.5 },
          colors: ["#eab308", "#ffffff"],
        });
      } else if (data.multiplier === 0.5) {
        setResultMsg(`Got half back! You won ${data.winnings} coins.`);
      } else {
        setResultMsg(`💥 ZERO! YOU LOST ${betAmount} COINS.`);
      }
    }, 4000); // 4 ثواني هي مدة الأنيميشن
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-yellow-500 selection:text-black overflow-hidden">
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
          <div className="absolute top-0 left-1/2 w-64 h-64 bg-yellow-500/10 rounded-full blur-[100px] -translate-x-1/2 pointer-events-none"></div>

          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white uppercase drop-shadow-lg">
            Lucky <span className="text-yellow-500">Wheel</span> 🎡
          </h1>
          <p className="text-gray-500 mb-10 text-xs md:text-sm uppercase tracking-widest">
            Spin to multiply your bet
          </p>

          {/* العجلة */}
          <div className="relative w-[300px] h-[300px] md:w-[400px] md:h-[400px] mx-auto mb-10">
            {/* المؤشر اللي فوق (السهم) */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-white z-20 drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>

            {/* جسم العجلة الدوار */}
            <div
              className="w-full h-full rounded-full border-[10px] border-[#1a1a1e] shadow-[0_0_50px_rgba(0,0,0,0.8)_inset,0_0_30px_rgba(234,179,8,0.2)] overflow-hidden relative transition-transform duration-[4000ms] ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{
                transform: `rotate(${rotation}deg)`,
                background: `conic-gradient(
                  #1f2937 0 45deg, 
                  #8b5cf6 45deg 90deg, 
                  #1f2937 90deg 135deg, 
                  #3b82f6 135deg 180deg, 
                  #1f2937 180deg 225deg, 
                  #22c55e 225deg 270deg, 
                  #1f2937 270deg 315deg, 
                  #eab308 315deg 360deg
                )`,
              }}
            >
              {/* النصوص داخل العجلة */}
              {SEGMENTS.map((seg, i) => (
                <div
                  key={i}
                  className="absolute top-0 left-1/2 w-10 h-[50%] -translate-x-1/2 origin-bottom flex items-start justify-center pt-4 md:pt-6 font-black text-xl md:text-2xl drop-shadow-md text-white"
                  style={{ transform: `rotate(${i * 45 + 22.5}deg)` }}
                >
                  <span className="-rotate-90 origin-center mt-6">
                    {seg.label}
                  </span>
                </div>
              ))}

              {/* النقطة المركزية */}
              <div className="absolute top-1/2 left-1/2 w-12 h-12 bg-[#121214] border-4 border-[#2a2a35] rounded-full -translate-x-1/2 -translate-y-1/2 z-10 shadow-xl"></div>
            </div>
          </div>

          <div
            className={`h-8 mb-8 font-black text-lg tracking-wider uppercase ${resultMsg.includes("WON") ? "text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]" : resultMsg.includes("half") ? "text-purple-400" : "text-red-500"}`}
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
                disabled={isSpinning}
                placeholder="Bet Amount"
                className="w-full pl-12 pr-4 py-4 bg-[#0a0a0c] border border-white/10 rounded-2xl text-yellow-500 font-bold text-xl focus:outline-none focus:border-yellow-500/50 transition-all disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleSpin}
              disabled={isSpinning}
              className={`w-full sm:w-auto px-10 py-4 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 ${isSpinning ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/10" : "bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-[0_0_30px_rgba(234,179,8,0.4)] hover:shadow-[0_0_50px_rgba(234,179,8,0.6)] transform hover:-translate-y-1"}`}
            >
              {isSpinning ? "SPINNING..." : "SPIN WHEEL"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
