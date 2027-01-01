
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import {
  Eye, EyeOff, Mail, Lock, User, ArrowRight, Compass,
  LoaderCircle, Store, Backpack
} from "lucide-react";

const API = "https://jatra-9isf.onrender.com/api/vendor-portal";

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const isSignup = location.pathname === "/signup";

  const [role, setRole] = useState("tourist");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getFirebaseError = (code) => {
    const errors = {
      "auth/email-already-in-use": "This email is already registered. Please log in.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/weak-password": "Password must contain at least 6 characters.",
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/user-disabled": "This account has been disabled.",
      "auth/popup-closed-by-user": "Google sign-in was cancelled.",
      "auth/popup-blocked": "Your browser blocked the sign-in popup.",
      "auth/network-request-failed": "Please check your internet connection.",
      "auth/too-many-requests": "Too many attempts. Please try again later.",
    };

    return errors[code] || "Something went wrong. Please try again.";
  };

  const saveAccountRole = async (user, selectedRole, displayName = "") => {
    const response = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.uid,
        email: user.email,
        name: displayName || user.displayName || "",
        role: selectedRole,
      }),
    });

    if (!response.ok) {
      throw new Error("Your account was created, but we couldn't save its account type. Please try signing in again.");
    }
  };

  const getAccountRole = async (user) => {
    const response = await fetch(`${API}/account/${user.uid}`);

    if (response.status === 404) {
      // Existing JATRA accounts are treated as tourist accounts.
      await saveAccountRole(user, "tourist");
      return "tourist";
    }

    if (!response.ok) {
      throw new Error("Unable to retrieve your account details.");
    }

    const data = await response.json();
    return data.role;
  };

  const redirectByRole = (accountRole) => {
    navigate(accountRole === "vendor" ? "/vendor/dashboard" : "/");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (isSignup) {
        if (!name.trim()) throw new Error("Please enter your name.");

        const result = await createUserWithEmailAndPassword(
          auth, email, password
        );

        await updateProfile(result.user, {
          displayName: name.trim(),
        });

        await saveAccountRole(result.user, role, name.trim());
        redirectByRole(role);
      } else {
        const result = await signInWithEmailAndPassword(
          auth, email, password
        );

        const accountRole = await getAccountRole(result.user);
        redirectByRole(accountRole);
      }
    } catch (err) {
      setError(err.code ? getFirebaseError(err.code) : err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const result = await signInWithPopup(auth, googleProvider);

      let accountRole;

      if (isSignup) {
        await saveAccountRole(result.user, role);
        accountRole = role;
      } else {
        accountRole = await getAccountRole(result.user);
      }

      redirectByRole(accountRole);
    } catch (err) {
      setError(err.code ? getFirebaseError(err.code) : err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("Password reset link sent! Check your inbox.");
    } catch (err) {
      setError(getFirebaseError(err.code));
    }
  };

  return (
    <main className="min-h-screen bg-[#101D16] text-white flex">
      <section className="hidden lg:flex w-1/2 relative items-center justify-center overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=1400"
          alt="Lush green forest"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101D16]/95 via-[#101D16]/65 to-[#101D16]/40" />

        <div className="relative z-10 max-w-lg px-16">
          <Link to="/" className="font-display text-4xl tracking-widest">
            JATRA<span className="text-[#D9A85B]">.</span>
          </Link>
          <p className="uppercase tracking-[5px] text-[#D9A85B] text-xs mt-20 mb-6">
            The unexplored heart of India
          </p>
          <h1 className="font-display text-6xl leading-tight">
            Every journey<br />begins with<br />
            <em className="text-[#E5BD80]">a discovery.</em>
          </h1>
          <p className="text-white/70 mt-7 text-lg leading-8">
            Discover hidden destinations, experience vibrant cultures
            and create memories across Jharkhand.
          </p>
          <div className="flex items-center gap-3 mt-10 text-[#E5BD80]">
            <Compass size={22} />
            <span className="text-sm tracking-widest">
              DISCOVER. EXPERIENCE. REMEMBER.
            </span>
          </div>
        </div>
      </section>

      <section className="w-full lg:w-1/2 min-h-screen flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden block mb-12">
            <span className="font-display text-4xl tracking-widest">
              JATRA<span className="text-[#D9A85B]">.</span>
            </span>
          </Link>

          <div className="mb-8">
            <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-4">
              Welcome to JATRA
            </p>
            <h2 className="font-display text-5xl font-semibold">
              {isSignup ? "Create account." : "Welcome back."}
            </h2>
            <p className="text-white/55 mt-4 leading-7">
              {isSignup
                ? "Choose how you want to be part of JATRA."
                : "Sign in to continue your journey with us."}
            </p>
          </div>

          {isSignup && (
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={() => setRole("tourist")}
                className={`rounded-xl border p-4 text-left transition ${
                  role === "tourist"
                    ? "border-[#D9A85B] bg-[#D9A85B]/10"
                    : "border-white/15 bg-[#1C3022]"
                }`}
              >
                <Backpack className="mb-3 text-[#E5BD80]" size={23} />
                <span className="block font-semibold">Tourist</span>
                <span className="mt-1 block text-xs text-white/50">
                  Explore and travel
                </span>
                {role === "tourist" && (
                  <span className="mt-2 block text-xs text-[#E5BD80]">
                    Selected
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setRole("vendor")}
                className={`rounded-xl border p-4 text-left transition ${
                  role === "vendor"
                    ? "border-[#D9A85B] bg-[#D9A85B]/10"
                    : "border-white/15 bg-[#1C3022]"
                }`}
              >
                <Store className="mb-3 text-[#E5BD80]" size={23} />
                <span className="block font-semibold">Vendor</span>
                <span className="mt-1 block text-xs text-white/50">
                  Manage your business
                </span>
                {role === "vendor" && (
                  <span className="mt-2 block text-xs text-[#E5BD80]">
                    Selected
                  </span>
                )}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 border border-white/20 rounded-xl py-4 hover:bg-white/10 transition disabled:opacity-50"
          >
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt=""
              className="w-5 h-5"
            />
            Continue with Google
          </button>

          <div className="flex items-center gap-4 my-7">
            <div className="flex-1 h-px bg-white/15" />
            <span className="text-white/40 text-xs uppercase tracking-widest">
              Or continue with email
            </span>
            <div className="flex-1 h-px bg-white/15" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isSignup && (
              <div>
                <label className="block text-sm text-white/70 mb-2">
                  Full name
                </label>
                <div className="relative">
                  <User size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    required
                    className="w-full bg-[#1C3022] border border-white/10 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-[#D9A85B]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm text-white/70 mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full bg-[#1C3022] border border-white/10 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-[#D9A85B]"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-white/70">Password</label>
                {!isSignup && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs text-[#E5BD80] hover:text-white"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="relative">
                <Lock size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  minLength={6}
                  required
                  className="w-full bg-[#1C3022] border border-white/10 rounded-xl py-4 pl-12 pr-12 outline-none focus:border-[#D9A85B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-[#E5BD80]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg p-3">
                {error}
              </p>
            )}

            {message && (
              <p className="text-green-300 text-sm bg-green-400/10 border border-green-400/20 rounded-lg p-3">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-[#D9A85B] text-[#17241A] rounded-xl py-4 font-semibold hover:bg-[#E5BD80] disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={20} className="animate-spin" />
              ) : (
                <>
                  {isSignup
                    ? `Create ${role} account`
                    : "Sign in"}
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-white/55 mt-8 text-sm">
            {isSignup ? "Already have an account?" : "New to JATRA?"}{" "}
            <Link
              to={isSignup ? "/login" : "/signup"}
              className="text-[#E5BD80] font-semibold hover:text-white"
            >
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>

          <div className="text-center mt-12">
            <Link to="/" className="text-white/40 text-sm hover:text-[#E5BD80]">
              ← Back to exploring JATRA
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
