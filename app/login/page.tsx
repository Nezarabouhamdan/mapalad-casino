"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      if (data.user) {
        await supabase
          .from("profiles")
          .insert([{ id: data.user.id, email: data.user.email }]);
        router.push("/");
      }
    }
    setLoading(false);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      router.push("/");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] px-4 selection:bg-yellow-500 selection:text-black">
      {/* إضاءة خلفية */}
      <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-yellow-500/10 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

      <div className="max-w-md w-full bg-[#121214] p-10 rounded-3xl shadow-2xl border border-white/5 relative z-10 backdrop-blur-sm">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black tracking-widest text-white mb-2 cursor-default">
            <span className="text-yellow-500">MAPALAD</span> CASINO
          </h2>
          <p className="text-gray-500 text-sm tracking-wide uppercase">
            Premium Gaming Experience
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 text-sm text-center shadow-lg">
            {error}
          </div>
        )}

        <form className="space-y-5">
          <div>
            <label className="block text-gray-400 text-xs uppercase tracking-wider mb-2 font-semibold">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-3 bg-[#1a1a1e] border border-white/10 rounded-xl focus:outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/50 text-white transition-all placeholder:text-gray-600"
              placeholder="player@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-gray-400 text-xs uppercase tracking-wider mb-2 font-semibold">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-3 bg-[#1a1a1e] border border-white/10 rounded-xl focus:outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/50 text-white transition-all placeholder:text-gray-600"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="flex flex-col gap-4 pt-6">
            <button
              onClick={handleSignIn}
              disabled={loading}
              className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-3 px-4 rounded-xl transition duration-300 uppercase tracking-widest text-sm"
            >
              Sign In
            </button>
            <button
              onClick={handleSignUp}
              disabled={loading}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-black py-3 px-4 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(234,179,8,0.2)] hover:shadow-[0_0_30px_rgba(234,179,8,0.4)] uppercase tracking-widest text-sm"
            >
              {loading ? "Processing..." : "Create Account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
