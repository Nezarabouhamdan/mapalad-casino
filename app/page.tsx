"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";

// قائمة كل ألعاب الكازينو (النشطة والجديدة)
const GAMES = [
  {
    id: "color-game",
    name: "Color Game (Perya)",
    icon: "🎲",
    desc: "The classic Filipino carnival game.",
    color: "from-[#2a1215] to-[#122a18]",
    isReady: true,
    badge: "HOT",
  },
  {
    id: "slots",
    name: "Mapalad Slots",
    icon: "🎰",
    desc: "Spin the reels to hit the grand jackpot.",
    color: "from-[#251235] to-[#151235]",
    isReady: true,
    badge: "",
  },
  {
    id: "ocean-king",
    name: "Ocean King",
    icon: "🐠",
    desc: "Dive deep and shoot the golden fish.",
    color: "from-[#122b35] to-[#121a35]",
    isReady: true,
    badge: "NEW",
  },
  {
    id: "mines",
    name: "Mines",
    icon: "💣",
    desc: "Avoid the bombs and multiply your bet.",
    color: "from-[#2a1b12] to-[#1a120a]",
    isReady: true,
    badge: "HOT",
  },
  {
    id: "plinko",
    name: "Plinko",
    icon: "🔽",
    desc: "Drop the ball and watch your multiplier grow.",
    color: "from-[#121a2a] to-[#0a0f1a]",
    isReady: true,
    badge: "TRENDING",
  },
  {
    id: "crash",
    name: "Aviator Crash",
    icon: "🚀",
    desc: "Cash out before the plane crashes!",
    color: "from-[#2a1225] to-[#1a0a15]",
    isReady: true,
    badge: "HOT",
  },
  {
    id: "dragon-tiger",
    name: "Dragon Tiger",
    icon: "🐉",
    desc: "Fast-paced Asian card game.",
    color: "from-[#2a1212] to-[#1a0a0a]",
    isReady: true,
    badge: "",
  },
  {
    id: "lucky-wheel",
    name: "Lucky Wheel",
    icon: "🎡",
    desc: "Spin the wheel of fortune.",
    color: "from-[#252a12] to-[#151a0a]",
    isReady: true,
    badge: "",
  },
  {
    id: "roulette",
    name: "Roulette",
    icon: "🎯",
    desc: "Bet on your lucky numbers.",
    color: "from-[#122a25] to-[#0a1a15]",
    isReady: true,
    badge: "",
  },
  {
    id: "coin-flip",
    name: "Coin Flip",
    icon: "🪙",
    desc: "Heads or Tails? Double your money instantly.",
    color: "from-[#2a2512] to-[#1a150a]",
    isReady: true,
    badge: "",
  },
  {
    id: "dice",
    name: "Crypto Dice",
    icon: "🎲",
    desc: "Roll under or over to win.",
    color: "from-[#1a122a] to-[#0a0a1a]",
    isReady: true,
    badge: "",
  },
  {
    id: "baccarat",
    name: "Baccarat",
    icon: "🃏",
    desc: "The ultimate high-roller card game.",
    color: "from-[#12152a] to-[#0a0a1a]",
    isReady: true,
    badge: "",
  },
  {
    id: "keno",
    name: "Keno",
    icon: "🎱",
    desc: "Pick your numbers and win the lottery.",
    color: "from-[#2a122a] to-[#1a0a1a]",
    isReady: true,
    badge: "",
  },
];

export default function HomePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const getUserProfile = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();
      if (data) setProfile(data);
      setLoading(false);
    };
    getUserProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const handleGameClick = (id: string, isReady: boolean) => {
    if (isReady) {
      router.push(`/${id}`);
    } else {
      alert(
        "This game is currently under maintenance. Please check back soon!",
      );
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#050505] flex justify-center items-center">
        <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-gray-100 font-sans selection:bg-yellow-500 selection:text-black">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#121214] border-b border-white/5 shadow-2xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="text-2xl font-black tracking-widest text-white cursor-pointer flex items-center gap-2">
            <span className="text-yellow-500">MAPALAD</span> CASINO
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="bg-[#1a1a1e] px-5 py-2 rounded-full border border-yellow-500/20 flex items-center gap-3">
              <span className="text-gray-400 text-xs uppercase tracking-wider hidden sm:block">
                Balance
              </span>
              <span className="text-yellow-500 font-bold text-lg">
                {profile?.balance || 0} <span className="text-sm">🪙</span>
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-gray-500 hover:text-white transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#101322] to-[#0a0a0c] border border-white/5 p-10 sm:p-14 mb-16 flex flex-col md:flex-row justify-between items-center shadow-2xl">
          <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-yellow-500/5 rounded-full blur-[120px] -translate-y-1/2 pointer-events-none"></div>
          <div className="relative z-10 text-center md:text-left mb-8 md:mb-0">
            <h1 className="text-5xl sm:text-6xl font-black mb-4 text-white drop-shadow-lg tracking-tight">
              Mabuhay! <br />{" "}
              <span className="text-yellow-500">Test Your Luck.</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-md">
              Experience the thrill of the Philippines' most premium online
              gaming platform.
            </p>
          </div>
          <button
            onClick={() => router.push("/topup")}
            className="relative z-10 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-black text-lg py-4 px-10 rounded-full shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:shadow-[0_0_30px_rgba(234,179,8,0.5)] transform hover:-translate-y-1 transition-all duration-300 uppercase tracking-wide"
          >
            + Top Up Coins
          </button>
        </div>

        {/* Casino Lobby Title */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-1.5 h-8 bg-yellow-500 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]"></div>
          <h2 className="text-2xl font-bold uppercase tracking-wider text-white">
            Casino Lobby
          </h2>
        </div>

        {/* Games Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {GAMES.map((game) => (
            <div
              key={game.id}
              onClick={() => handleGameClick(game.id, game.isReady)}
              className={`group bg-[#121214] rounded-2xl overflow-hidden border border-white/5 transition-all duration-300 shadow-xl relative
                ${game.isReady ? "cursor-pointer hover:border-yellow-500/50 hover:-translate-y-2" : "cursor-not-allowed opacity-80"}`}
            >
              {/* Game Cover */}
              <div
                className={`h-48 bg-gradient-to-br ${game.color} relative flex items-center justify-center`}
              >
                <span
                  className={`text-6xl transform transition duration-500 drop-shadow-2xl ${game.isReady ? "group-hover:scale-110" : "grayscale"}`}
                >
                  {game.icon}
                </span>

                {/* Badges */}
                {game.badge && (
                  <div
                    className={`absolute top-4 right-4 text-black text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-lg
                    ${
                      game.badge === "HOT"
                        ? "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]"
                        : game.badge === "NEW"
                          ? "bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]"
                          : "bg-purple-400 shadow-[0_0_10px_rgba(192,132,252,0.5)]"
                    }`}
                  >
                    {game.badge}
                  </div>
                )}

                {/* Maintenance Overlay for unready games */}
                {!game.isReady && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
                    <span className="bg-black/80 text-white text-xs font-bold px-4 py-2 rounded-full border border-white/10 uppercase tracking-widest">
                      Coming Soon
                    </span>
                  </div>
                )}
              </div>

              {/* Game Info */}
              <div className="p-6">
                <h3
                  className={`text-xl font-bold mb-2 transition-colors ${game.isReady ? "text-white group-hover:text-yellow-500" : "text-gray-400"}`}
                >
                  {game.name}
                </h3>
                <p className="text-gray-500 text-sm">{game.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
