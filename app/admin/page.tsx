"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [amountInput, setAmountInput] = useState<{ [key: string]: string }>({});
  const [refInput, setRefInput] = useState<{ [key: string]: string }>({});
  const router = useRouter();

  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }
      fetchUsers();
    };

    checkAuthAndFetch();
  }, []);

  const fetchUsers = async () => {
    const { data, error } = await supabase.rpc("get_all_profiles");

    if (error) {
      alert("Access Denied: You are not an admin!");
      router.push("/login");
    } else {
      setUsers(data || []);
    }
    setLoading(false);
  };

  const handleAddCoins = async (userId: string) => {
    const amount = parseInt(amountInput[userId] || "0");
    const ziinaRef = refInput[userId] || "Manual";

    if (amount <= 0) return alert("Please enter a valid amount");

    const { error } = await supabase.rpc("admin_add_coin", {
      target_user_id: userId,
      coin_amount: amount,
      ziina_ref: ziinaRef,
    });

    if (error) {
      alert("Error adding coins: " + error.message);
    } else {
      alert(`Successfully added ${amount} coins!`);
      setAmountInput({ ...amountInput, [userId]: "" });
      setRefInput({ ...refInput, [userId]: "" });
      fetchUsers();
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#050505] flex justify-center items-center">
        <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white p-8 selection:bg-yellow-500 selection:text-black">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-10 border-b border-white/5 pb-6">
          <div className="w-2 h-10 bg-yellow-500 rounded-full shadow-[0_0_15px_rgba(234,179,8,0.5)]"></div>
          <div>
            <h1 className="text-3xl font-black tracking-widest text-white">
              ADMIN <span className="text-yellow-500">DASHBOARD</span>
            </h1>
            <p className="text-gray-500 text-sm mt-1 uppercase tracking-wide">
              Manage Players & Manual Top-ups
            </p>
          </div>
        </div>

        <div className="bg-[#121214] rounded-3xl shadow-2xl overflow-hidden border border-white/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#1a1a1e] border-b border-white/5">
                <tr>
                  <th className="p-5 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Player Email
                  </th>
                  <th className="p-5 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Current Balance
                  </th>
                  <th className="p-5 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Ziina Reference
                  </th>
                  <th className="p-5 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Add Coins
                  </th>
                  <th className="p-5 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="p-5 text-gray-300 font-medium">
                      {user.email}
                    </td>
                    <td className="p-5 font-bold text-yellow-500 text-lg">
                      {user.balance} <span className="text-sm">🪙</span>
                    </td>
                    <td className="p-5">
                      <input
                        type="text"
                        placeholder="Ref # (Optional)"
                        value={refInput[user.id] || ""}
                        onChange={(e) =>
                          setRefInput({
                            ...refInput,
                            [user.id]: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 bg-[#0a0a0c] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-yellow-500/50 placeholder:text-gray-600 transition-all"
                      />
                    </td>
                    <td className="p-5">
                      <input
                        type="number"
                        placeholder="Amount"
                        value={amountInput[user.id] || ""}
                        onChange={(e) =>
                          setAmountInput({
                            ...amountInput,
                            [user.id]: e.target.value,
                          })
                        }
                        className="w-28 px-3 py-2 bg-[#0a0a0c] border border-white/10 rounded-lg text-sm text-yellow-500 font-bold focus:outline-none focus:border-yellow-500/50 placeholder:text-gray-600 transition-all"
                      />
                    </td>
                    <td className="p-5">
                      <button
                        onClick={() => handleAddCoins(user.id)}
                        className="bg-green-600/20 hover:bg-green-500 border border-green-500/50 text-green-400 hover:text-black px-5 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all duration-300"
                      >
                        Top Up
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
