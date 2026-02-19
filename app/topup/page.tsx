"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function TopUpPage() {
  const [balance, setBalance] = useState(0);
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

  // هذا الزر بيفتح رابط الدفع تبع Ziina في صفحة جديدة
  const handlePaymentRedirect = () => {
    // استبدل هذا الرابط برابط الدفع الحقيقي تبعك من Ziina
    const ziinaLink = "https://pay.ziina.com/mapaladcasino";
    window.open(ziinaLink, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-green-500 selection:text-black">
      {/* Header */}
      <header className="bg-[#121214] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white uppercase tracking-widest text-xs font-bold transition"
          >
            ← Back to Lobby
          </button>
          <div className="bg-[#1a1a1e] px-4 py-2 rounded-full border border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.1)]">
            <span className="text-gray-400 text-xs uppercase tracking-wider mr-2">
              Balance
            </span>
            <span className="text-green-400 font-bold">{balance} 🪙</span>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto p-6 mt-8">
        <div className="bg-[#121214] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
          {/* إضاءة خضراء لتدل على الماليات */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-[100px] pointer-events-none"></div>

          <div className="text-center mb-10 relative z-10">
            <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-white uppercase drop-shadow-lg">
              Buy <span className="text-green-500">Coins</span> 💳
            </h1>
            <p className="text-gray-400 text-sm uppercase tracking-widest">
              Secure & Fast Top-Up via Ziina Gateway
            </p>
          </div>

          {/* خطوات الدفع */}
          <div className="space-y-6 relative z-10 mb-10">
            <div className="bg-[#1a1a1e] p-6 rounded-2xl border border-white/5 flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 font-black flex items-center justify-center shrink-0 border border-green-500/30">
                1
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1 uppercase tracking-wider">
                  Click to Pay
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Click the secure button below to be redirected to our official
                  Ziina payment link. You can pay using your Card, Apple Pay, or
                  Google Pay.
                </p>
              </div>
            </div>

            <div className="bg-[#1a1a1e] p-6 rounded-2xl border border-white/5 flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 font-black flex items-center justify-center shrink-0 border border-green-500/30">
                2
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1 uppercase tracking-wider">
                  Save Reference
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  After completing the payment, copy your Reference ID or take a
                  screenshot of your receipt.
                </p>
              </div>
            </div>

            <div className="bg-[#1a1a1e] p-6 rounded-2xl border border-white/5 flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 font-black flex items-center justify-center shrink-0 border border-green-500/30">
                3
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1 uppercase tracking-wider">
                  Coins Added
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Our admin team will verify your payment instantly and credit
                  the coins directly to your Mapalad account within 2-5 minutes.
                </p>
              </div>
            </div>
          </div>

          {/* زر التوجيه للبوابة */}
          <div className="text-center relative z-10">
            <button
              onClick={handlePaymentRedirect}
              className="w-full md:w-auto px-12 py-5 rounded-2xl text-lg font-black tracking-widest uppercase transition-all duration-300 bg-gradient-to-r from-green-500 to-green-600 text-black shadow-[0_0_30px_rgba(34,197,94,0.3)] hover:shadow-[0_0_50px_rgba(34,197,94,0.5)] transform hover:-translate-y-1"
            >
              Pay Securely with Ziina ↗
            </button>
            <p className="mt-4 text-xs text-gray-600 uppercase tracking-widest flex items-center justify-center gap-2">
              <span>🔒 256-bit Secure Encryption</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
