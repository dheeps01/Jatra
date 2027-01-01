import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

const API = "https://jatra-9isf.onrender.com";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [points, setPoints] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    loadProfile(user.uid);
  }, [user]);

  async function loadProfile(userId = user?.uid) {
    if (!userId) return;

    setLoading(true);
    setError("");

    try {
      const [balanceResponse, historyResponse] = await Promise.all([
        fetch(`${API}/api/rewards/balance/${userId}`),
        fetch(`${API}/api/rewards/history/${userId}`),
      ]);

      if (!balanceResponse.ok || !historyResponse.ok) {
        throw new Error("We couldn't load your profile activity. Please try again.");
      }

      const balanceData = await balanceResponse.json();
      const historyData = await historyResponse.json();

      setPoints(balanceData.points || 0);
      setHistory(historyData.history || []);
    } catch (requestError) {
      setError(requestError.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }

  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#101D16] text-white flex items-center justify-center px-6">
        <p className="text-[#E5BD80]">Loading your JATRA profile...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#101D16] text-white flex items-center justify-center px-6 py-16">
        <section className="w-full max-w-md rounded-3xl border border-[#526B4D] bg-[#1C3022] p-8 text-center">
          <div className="mb-4 text-5xl">👤</div>
          <p className="mb-3 text-xs font-semibold tracking-[3px] text-[#D9A85B]">YOUR JATRA ACCOUNT</p>
          <h1 className="mb-3 font-display text-4xl">Your profile awaits</h1>
          <p className="mb-7 leading-7 text-white/65">Log in to view your account details, sustainability points and reward history.</p>
          <Link to="/login" className="inline-flex rounded-full bg-[#D9A85B] px-7 py-3 font-semibold text-[#17241A] transition hover:bg-white">
            Login to Continue
          </Link>
          <p className="mt-5 text-sm text-white/60">
            New to JATRA? <Link to="/signup" className="text-[#E5BD80] hover:text-white">Create an account</Link>
          </p>
        </section>
      </main>
    );
  }

  const displayName = user.displayName || "JATRA Traveller";
  const initial = displayName.trim().charAt(0).toUpperCase() || "J";

  return (
    <main className="min-h-screen bg-[#101D16] px-5 py-12 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="text-sm text-[#E5BD80] transition hover:text-white">← Back to JATRA</Link>
          <Link to="/rewards" className="rounded-full border border-[#D9A85B] px-5 py-2.5 text-sm font-semibold text-[#E5BD80] transition hover:bg-[#D9A85B] hover:text-[#17241A]">
            Sustainability Rewards →
          </Link>
        </div>

        <header className="mb-9">
          <p className="mb-3 text-xs font-semibold tracking-[4px] text-[#D9A85B]">YOUR JATRA ACCOUNT</p>
          <h1 className="font-display text-5xl font-semibold sm:text-6xl">My <em className="text-[#E5BD80]">Profile.</em></h1>
          <p className="mt-3 text-white/60">Your travel account and sustainability journey in one place.</p>
        </header>

        <section className="mb-7 flex flex-col gap-5 rounded-3xl border border-[#344B39] bg-[#1C3022] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#D9A85B] bg-[#294631] font-display text-4xl text-[#E5BD80]">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs tracking-[2px] text-[#D9A85B]">TRAVELLER PROFILE</p>
            <h2 className="break-words font-display text-3xl font-semibold">{displayName}</h2>
            <p className="mt-1 break-all text-sm text-white/60">{user.email || "No email address available"}</p>
          </div>
          <Link to="/rewards" className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#D9A85B] px-6 py-3 text-sm font-semibold text-[#17241A] transition hover:bg-white">
            Open Rewards
          </Link>
        </section>

        <section className="mb-7 grid gap-5 sm:grid-cols-2">
          <div className="rounded-3xl border border-[#526B4D] bg-gradient-to-br from-[#294631] to-[#1C3022] p-7">
            <p className="text-xs font-semibold tracking-[2px] text-[#E5BD80]">SUSTAINABILITY POINTS</p>
            <div className="mt-3 flex items-end gap-3">
              <span className="font-display text-6xl font-semibold">{loading ? "..." : points}</span>
              <span className="pb-2 text-sm text-white/60">green points</span>
            </div>
            <p className="mt-3 text-sm leading-6 text-white/60">Points earned from successful scans at participating vendors.</p>
          </div>

          <div className="rounded-3xl border border-[#344B39] bg-[#1C3022] p-7">
            <p className="text-xs font-semibold tracking-[2px] text-[#D9A85B]">REWARD ACTIVITY</p>
            <p className="mt-3 font-display text-6xl font-semibold">{loading ? "..." : history.length}</p>
            <p className="mt-3 text-sm leading-6 text-white/60">Recorded reward transactions in your history.</p>
          </div>
        </section>

        <section className="rounded-3xl border border-[#344B39] bg-[#1C3022] p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[3px] text-[#D9A85B]">YOUR JOURNEY</p>
              <h2 className="font-display text-3xl font-semibold">Reward History</h2>
            </div>
            <button onClick={() => loadProfile()} disabled={loading} className="rounded-full border border-[#657A61] px-4 py-2 text-sm text-[#E5BD80] transition hover:border-[#D9A85B] disabled:opacity-50">
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          {error && <p className="mb-5 rounded-xl bg-[#512D29] p-4 text-sm text-white">{error}</p>}

          {loading && history.length === 0 ? (
            <p className="py-8 text-center text-white/60">Loading your reward history...</p>
          ) : history.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mb-3 text-4xl">🍃</div>
              <h3 className="font-display text-2xl">Your journey starts here</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/60">You don't have any reward activity yet. Visit Sustainability Rewards and scan a participating vendor's QR code to earn points.</p>
              <Link to="/rewards" className="mt-6 inline-flex rounded-full bg-[#D9A85B] px-6 py-3 text-sm font-semibold text-[#17241A] transition hover:bg-white">Go to Sustainability Rewards</Link>
            </div>
          ) : (
            <div className="divide-y divide-[#344B39]">
              {history.map((item, index) => {
                const earned = item.action === "EARN";
                const date = item.created_at ? new Date(`${item.created_at} UTC`).toLocaleString() : "Date unavailable";

                return (
                  <div key={`${item.id || item.created_at || "reward"}-${index}`} className="flex flex-wrap items-center gap-4 py-5 first:pt-0 last:pb-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#294631] text-xl">🌿</div>
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-semibold">{item.vendor_id || "JATRA vendor"}</p>
                      <p className="mt-1 text-xs text-white/50">{date}</p>
                      <p className="mt-1 text-xs text-[#E5BD80]">{earned ? "Points earned" : "Points redeemed"}</p>
                    </div>
                    <strong className={earned ? "text-lg text-[#80C995]" : "text-lg text-[#E5BD80]"}>
                      {earned ? "+" : "-"}{item.points}
                    </strong>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs leading-6 text-white/40">Reward redemption is not available yet. Your profile currently displays your account details and recorded sustainability points.</p>
      </div>
    </main>
  );
}
