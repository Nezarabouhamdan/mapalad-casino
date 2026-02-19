"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

export default function OceanKingGame() {
  const [balance, setBalance] = useState(0);
  const [cannonPower, setCannonPower] = useState<number>(10);
  const [isShooting, setIsShooting] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
  const [activeTarget, setActiveTarget] = useState<string | null>(null);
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

  const handleShoot = async (targetType: string, targetName: string) => {
    if (cannonPower <= 0) return alert("Select cannon power first!");
    if (cannonPower > balance)
      return alert("Insufficient coins for this bullet! Top up.");

    setIsShooting(true);
    setActiveTarget(targetType);
    setResultMsg("Shooting... 💥");

    // استدعاء السيرفر لحساب الطلقة
    const { data, error } = await supabase.rpc("play_ocean_king", {
      bet_amount: cannonPower,
      target_type: targetType,
    });

    // تأخير بسيط لمحاكاة وصول الطلقة
    setTimeout(() => {
      setIsShooting(false);
      setActiveTarget(null);

      if (error) {
        alert(error.message);
        setResultMsg("");
      } else if (data) {
        setBalance(data.new_balance);

        if (data.caught) {
          setResultMsg(
            `🎯 CAUGHT THE ${targetName.toUpperCase()}! WON ${data.winnings} COINS!`,
          );

          // احتفال حسب نوع السمكة
          if (targetType === "boss") {
            confetti({
              particleCount: 300,
              spread: 120,
              origin: { y: 0.4 },
              colors: ["#eab308", "#ef4444"],
            });
          } else {
            confetti({
              particleCount: 100,
              spread: 60,
              origin: { y: 0.6 },
              colors: ["#3b82f6", "#22c55e"],
            });
          }
        } else {
          setResultMsg(
            `💨 Missed the ${targetName}... Lost ${cannonPower} coins.`,
          );
        }
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-cyan-500 selection:text-black font-sans overflow-hidden relative">
      {/* خلفية أعماق البحر مع إضاءة */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-cyan-900/20 via-[#020617] to-[#020617] pointer-events-none"></div>
      <div className="absolute top-1/4 left-1/2 w-[800px] h-[400px] bg-cyan-500/10 rounded-full blur-[150px] -translate-x-1/2 pointer-events-none"></div>

      {/* Header */}
      <header className="bg-[#0f172a]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1e293b] px-5 py-2 rounded-full border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-cyan-400 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 mt-6 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 drop-shadow-[0_0_10px_rgba(6,182,212,0.8)]">
            Ocean King 🐠
          </h1>
          <p className="text-cyan-200/60 uppercase tracking-widest text-xs font-bold">
            Lock, Load, and Shoot the Golden Fish
          </p>
        </div>

        {/* مساحة الصيد (حوض السمك) */}
        <div className="bg-[#0b1120] rounded-[3rem] p-8 md:p-12 border border-cyan-900/50 shadow-[0_0_50px_rgba(6,182,212,0.1)_inset] relative mb-8 min-h-[400px] flex flex-col justify-center">
          <div
            className={`h-8 mb-8 font-black text-center text-lg md:text-xl tracking-wider uppercase ${resultMsg.includes("CAUGHT") ? "text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.8)]" : resultMsg.includes("Missed") ? "text-red-400" : "text-cyan-400 animate-pulse"}`}
          >
            {resultMsg || "CHOOSE A TARGET TO SHOOT"}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* سمكة صغيرة */}
            <div
              onClick={() => handleShoot("small", "Blue Fish")}
              className={`group relative bg-[#1e293b]/50 border border-blue-500/30 rounded-3xl p-6 text-center cursor-crosshair transition-all duration-300 hover:bg-blue-900/30 hover:border-blue-400 hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(59,130,246,0.3)] ${isShooting ? "pointer-events-none opacity-50" : ""}`}
            >
              {activeTarget === "small" && (
                <div className="absolute inset-0 bg-red-500/20 rounded-3xl animate-ping"></div>
              )}
              <div className="text-7xl mb-4 transform group-hover:scale-110 transition drop-shadow-2xl animate-[bounce_3s_infinite]">
                🐟
              </div>
              <h3 className="text-blue-400 font-bold uppercase tracking-widest text-sm mb-1">
                Blue Fish
              </h3>
              <p className="text-gray-400 text-xs font-bold uppercase">
                Pays 2x
              </p>
              <div className="mt-4 bg-blue-500/20 text-blue-300 text-[10px] py-1 rounded-full border border-blue-500/30 uppercase tracking-widest">
                High Chance
              </div>
            </div>

            {/* سمكة متوسطة */}
            <div
              onClick={() => handleShoot("medium", "Puffer Fish")}
              className={`group relative bg-[#1e293b]/50 border border-purple-500/30 rounded-3xl p-6 text-center cursor-crosshair transition-all duration-300 hover:bg-purple-900/30 hover:border-purple-400 hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(168,85,247,0.3)] ${isShooting ? "pointer-events-none opacity-50" : ""}`}
            >
              {activeTarget === "medium" && (
                <div className="absolute inset-0 bg-red-500/20 rounded-3xl animate-ping"></div>
              )}
              <div className="text-7xl mb-4 transform group-hover:scale-110 transition drop-shadow-2xl animate-[bounce_4s_infinite]">
                🐡
              </div>
              <h3 className="text-purple-400 font-bold uppercase tracking-widest text-sm mb-1">
                Puffer Fish
              </h3>
              <p className="text-gray-400 text-xs font-bold uppercase">
                Pays 4x
              </p>
              <div className="mt-4 bg-purple-500/20 text-purple-300 text-[10px] py-1 rounded-full border border-purple-500/30 uppercase tracking-widest">
                Medium Chance
              </div>
            </div>

            {/* زعيم (قرش/تنين) */}
            <div
              onClick={() => handleShoot("boss", "Golden Shark")}
              className={`group relative bg-[#1e293b]/50 border border-yellow-500/30 rounded-3xl p-6 text-center cursor-crosshair transition-all duration-300 hover:bg-yellow-900/30 hover:border-yellow-400 hover:-translate-y-2 hover:shadow-[0_0_40px_rgba(234,179,8,0.4)] ${isShooting ? "pointer-events-none opacity-50" : ""}`}
            >
              {activeTarget === "boss" && (
                <div className="absolute inset-0 bg-red-500/20 rounded-3xl animate-ping"></div>
              )}
              <div className="absolute top-3 right-3 bg-red-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                Boss
              </div>
              <div className="text-7xl mb-4 transform group-hover:scale-125 transition drop-shadow-2xl animate-[bounce_5s_infinite]">
                🦈
              </div>
              <h3 className="text-yellow-400 font-bold uppercase tracking-widest text-sm mb-1">
                Golden Shark
              </h3>
              <p className="text-gray-400 text-xs font-bold uppercase">
                Pays 20x (JACKPOT)
              </p>
              <div className="mt-4 bg-yellow-500/20 text-yellow-300 text-[10px] py-1 rounded-full border border-yellow-500/30 uppercase tracking-widest">
                Low Chance
              </div>
            </div>
          </div>
        </div>

        {/* لوحة التحكم بالمدفع (تحديد الرهان) */}
        <div className="bg-[#0f172a] p-6 rounded-3xl border border-cyan-900/50 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h3 className="text-cyan-400 font-bold uppercase tracking-widest text-sm mb-1">
              Cannon Power
            </h3>
            <p className="text-gray-500 text-xs uppercase">
              Select bullet cost
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setCannonPower(10)}
              className={`px-6 py-3 rounded-xl font-black transition-all ${cannonPower === 10 ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.5)]" : "bg-[#1e293b] text-gray-400 hover:bg-cyan-900/50 hover:text-cyan-400 border border-transparent hover:border-cyan-500/50"}`}
            >
              10 🪙
            </button>
            <button
              onClick={() => setCannonPower(50)}
              className={`px-6 py-3 rounded-xl font-black transition-all ${cannonPower === 50 ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.5)]" : "bg-[#1e293b] text-gray-400 hover:bg-cyan-900/50 hover:text-cyan-400 border border-transparent hover:border-cyan-500/50"}`}
            >
              50 🪙
            </button>
            <button
              onClick={() => setCannonPower(100)}
              className={`px-6 py-3 rounded-xl font-black transition-all ${cannonPower === 100 ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.5)]" : "bg-[#1e293b] text-gray-400 hover:bg-cyan-900/50 hover:text-cyan-400 border border-transparent hover:border-cyan-500/50"}`}
            >
              100 🪙
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
