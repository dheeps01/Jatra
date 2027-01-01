
import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

import GuidedTour from "./components/GuidedTour";
import DestinationPage from "./pages/DestinationPage";
import TripPlanner from "./pages/TripPlanner";
import ChatbotWidget from "./components/ChatbotWidget";
import AuthPage from "./pages/AuthPage";
import RewardsPage from "./pages/RewardsPage";
import ProfilePage from "./pages/ProfilePage";
import LocalWorkspace from "./pages/LocalWorkspace";
import VendorDashboard from "./pages/VendorDashboard";

import { destinations } from "./data/destinations";
import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

import {
  ArrowRight,
  MapPin,
  Menu,
  X,
  Mountain,
  Trees,
  Waves,
  Palette,
  UserRound,
  ChevronDown,
  LogOut,
  Gift,
  Store,
} from "lucide-react";

const API = "https://jatra-9isf.onrender.com";

const categories = [
  "All Destinations",
  "Waterfalls",
  "Hills & Scenic",
  "Wildlife & Nature",
  "Culture & Heritage",
];

const culture = [
  {
    title: "Tribal Art",
    description: "Discover the colours and stories of indigenous art.",
    image:
      "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=900",
  },
  {
    title: "Local Handicrafts",
    description: "Explore the craftsmanship of local artisans.",
    image:
      "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=900",
  },
  {
    title: "Traditional Heritage",
    description: "Experience the traditions and heritage of Jharkhand.",
    image:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900",
  },
];

function VendorRoute() {
  const [status, setStatus] = useState("loading");
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStatus("denied");
        return;
      }

      setUserId(user.uid);

      try {
        const response = await fetch(
          `${API}/api/vendor-portal/account/${user.uid}`
        );

        if (!response.ok) {
          setStatus("denied");
          return;
        }

        const account = await response.json();

        setStatus(account.role === "vendor" ? "allowed" : "denied");
      } catch (error) {
        console.error("Vendor access check failed:", error);
        setStatus("error");
      }
    });

    return () => unsubscribe();
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#101D16] text-white grid place-items-center">
        Checking account...
      </div>
    );
  }

  if (status === "denied") {
    return <Navigate to="/login" replace />;
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-[#101D16] text-white grid place-items-center px-6 text-center">
        Unable to verify your account. Please check that the backend is running.
      </div>
    );
  }

  return <VendorDashboard userId={userId} />;
}

function HomePage() {
  const [activeCategory, setActiveCategory] = useState("All Destinations");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [accountRole, setAccountRole] = useState(null);

  const navRef = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (!user) {
        setAccountOpen(false);
        setAccountRole(null);
        return;
      }

      try {
        const response = await fetch(
          `${API}/api/vendor-portal/account/${user.uid}`
        );

        if (response.ok) {
          const account = await response.json();
          setAccountRole(account.role);
        } else {
          setAccountRole("tourist");
        }
      } catch (error) {
        console.error("Account role lookup failed:", error);
        setAccountRole(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setMenuOpen(false);
        setAccountOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setAccountOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const filteredDestinations =
    activeCategory === "All Destinations"
      ? destinations
      : destinations.filter(
          (place) => place.category === activeCategory
        );

  const closeMenu = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setAccountOpen(false);
      setMenuOpen(false);
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const firstName =
    currentUser?.displayName?.split(" ")[0] || "Traveller";

  return (
    <main className="bg-[#101D16] text-white min-h-screen">
      {/* NAVIGATION */}
      <nav
        ref={navRef}
        className="absolute top-0 left-0 w-full z-30 px-6 md:px-12 lg:px-16 py-6"
      >
        <div className="flex justify-between items-center">
          <Link
            to="/"
            onClick={closeMenu}
            className="font-display text-3xl tracking-widest shrink-0"
          >
            JATRA<span className="text-[#D9A85B]">.</span>
          </Link>

          <div className="hidden md:flex items-center gap-5 lg:gap-7 text-sm text-white/85">
            <a href="#destinations" className="hover:text-[#D9A85B] transition">
              Destinations
            </a>

            <a href="#culture" className="hover:text-[#D9A85B] transition">
              Culture
            </a>

            <a href="#experiences" className="hover:text-[#D9A85B] transition">
              Experiences
            </a>

            <Link to="/plan" className="hover:text-[#D9A85B] transition">
              Plan Your Trip
            </Link>

            <Link to="/workspace" className="hover:text-[#D9A85B] transition">
              Local Workspace
            </Link>
          </div>

          {/* DESKTOP ACCOUNT */}
          <div className="hidden md:block relative">
            {currentUser ? (
              <>
                <button
                  onClick={() => setAccountOpen((previous) => !previous)}
                  className="flex items-center gap-2.5 border border-white/25 rounded-full px-4 py-2.5 hover:border-[#D9A85B] transition"
                  aria-expanded={accountOpen}
                  aria-haspopup="true"
                  aria-label="Open account menu"
                >
                  <span className="w-8 h-8 rounded-full bg-[#D9A85B] text-[#17241A] flex items-center justify-center">
                    <UserRound size={17} />
                  </span>

                  <span className="text-white/90 text-sm">{firstName}</span>

                  <ChevronDown
                    size={15}
                    className={`transition-transform ${
                      accountOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-full mt-3 w-56 bg-[#1C3022] border border-white/15 rounded-xl shadow-2xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-white font-medium">
                        {currentUser.displayName || "Traveller"}
                      </p>
                      <p className="text-white/45 text-xs truncate mt-1">
                        {currentUser.email}
                      </p>
                    </div>

                    {accountRole === "vendor" && (
                      <Link
                        to="/vendor/dashboard"
                        onClick={closeMenu}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-[#E5BD80] hover:bg-white/5 transition"
                      >
                        <Store size={17} />
                        Vendor Dashboard
                      </Link>
                    )}

                    <Link
                      to="/profile"
                      onClick={closeMenu}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/5 hover:text-[#E5BD80] transition"
                    >
                      <UserRound size={17} />
                      My Profile
                    </Link>

                    <Link
                      to="/rewards"
                      onClick={closeMenu}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/5 hover:text-[#E5BD80] transition"
                    >
                      <Gift size={17} />
                      Sustainability Rewards
                    </Link>

                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/5 hover:text-red-300 transition border-t border-white/10"
                    >
                      <LogOut size={17} />
                      Sign Out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/login"
                  className="hover:text-[#D9A85B] transition text-sm"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  className="bg-[#D9A85B] text-[#17241A] rounded-full px-5 py-2.5 font-semibold hover:bg-white transition text-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setMenuOpen((previous) => !previous)}
            className="md:hidden text-white p-2"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? <X size={27} /> : <Menu size={27} />}
          </button>
        </div>

        {/* MOBILE MENU */}
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="absolute top-full left-0 w-full bg-[#14251A] border-t border-white/10 shadow-xl md:hidden"
          >
            <div className="flex flex-col px-7 py-6 gap-5 text-base text-white/85">
              <a
                href="#destinations"
                onClick={closeMenu}
                className="hover:text-[#D9A85B] transition"
              >
                Destinations
              </a>

              <a
                href="#culture"
                onClick={closeMenu}
                className="hover:text-[#D9A85B] transition"
              >
                Culture
              </a>

              <a
                href="#experiences"
                onClick={closeMenu}
                className="hover:text-[#D9A85B] transition"
              >
                Experiences
              </a>

              <Link
                to="/plan"
                onClick={closeMenu}
                className="hover:text-[#D9A85B] transition"
              >
                Plan Your Trip
              </Link>

              <Link
                to="/workspace"
                onClick={closeMenu}
                className="hover:text-[#D9A85B] transition"
              >
                Local Workspace
              </Link>

              <div className="border-t border-white/10 pt-5">
                {currentUser ? (
                  <>
                    <p className="text-[#E5BD80] text-sm mb-4">
                      Hi, {firstName}
                    </p>

                    {accountRole === "vendor" && (
                      <Link
                        to="/vendor/dashboard"
                        onClick={closeMenu}
                        className="flex items-center gap-3 py-3 text-[#E5BD80] hover:text-white"
                      >
                        <Store size={18} />
                        Vendor Dashboard
                      </Link>
                    )}

                    <Link
                      to="/profile"
                      onClick={closeMenu}
                      className="flex items-center gap-3 py-3 hover:text-[#D9A85B]"
                    >
                      <UserRound size={18} />
                      My Profile
                    </Link>

                    <Link
                      to="/rewards"
                      onClick={closeMenu}
                      className="flex items-center gap-3 py-3 hover:text-[#D9A85B]"
                    >
                      <Gift size={18} />
                      Sustainability Rewards
                    </Link>

                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-3 py-3 hover:text-red-300"
                    >
                      <LogOut size={18} />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMenu}
                      className="block py-3 hover:text-[#D9A85B]"
                    >
                      Login
                    </Link>

                    <Link
                      to="/signup"
                      onClick={closeMenu}
                      className="block py-3 hover:text-[#D9A85B]"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section
        className="min-h-[750px] md:min-h-[900px] flex items-center relative bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(5,20,13,.85), rgba(5,20,13,.15)), linear-gradient(0deg, #101D16, transparent 40%), url('https://images.unsplash.com/photo-1448375240586-882707db888b?w=2000')`,
        }}
      >
        <div className="px-7 md:px-20 max-w-5xl pt-24">
          <p className="uppercase tracking-[5px] text-[#D9A85B] text-sm mb-8">
            The unexplored heart of India
          </p>

          <h1 className="font-display text-6xl md:text-8xl font-medium leading-tight">
            Into the wild.
            <br />
            <span className="italic font-normal text-[#E5BD80]">
              Into Jharkhand.
            </span>
          </h1>

          <p className="text-white/80 text-lg md:text-xl max-w-xl leading-8 mb-10 mt-6">
            Wander through ancient forests, discover hidden waterfalls,
            experience vibrant tribal cultures and find stories worth remembering.
          </p>

          <a
            href="#destinations"
            className="inline-flex items-center gap-4 bg-[#D9A85B] text-[#17241A] px-8 py-4 rounded-full font-semibold hover:bg-white transition"
          >
            Begin your journey <ArrowRight size={19} />
          </a>
        </div>

        <div className="absolute bottom-12 right-10 hidden md:block text-right">
          <p className="text-xs tracking-[4px] text-white/60">EXPLORE</p>
          <p className="font-display text-2xl tracking-widest">23° 21' N</p>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section id="destinations" className="px-7 md:px-16 py-24">
        <div className="mb-12">
          <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
            Discover the unexplored
          </p>

          <h2 className="font-display text-4xl md:text-6xl font-semibold">
            Places that <em className="text-[#E5BD80]">stay with you.</em>
          </h2>

          <p className="text-white/60 text-lg mt-5 max-w-xl leading-8">
            From mist-covered hills to cascading waterfalls,
            discover the beauty of Jharkhand.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-5 py-3 rounded-full border text-sm md:text-base transition duration-300 ${
                activeCategory === category
                  ? "bg-[#D9A85B] text-[#17241A] border-[#D9A85B] font-semibold"
                  : "border-white/25 text-white/75 hover:border-[#D9A85B] hover:text-[#D9A85B]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex justify-between items-center mb-7">
          <p className="text-white/60 text-sm">
            Showing{" "}
            <span className="text-[#D9A85B] font-semibold">
              {filteredDestinations.length}
            </span>{" "}
            destinations
          </p>

          <p className="text-white/40 text-xs tracking-widest uppercase hidden sm:block">
            Explore Jharkhand
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDestinations.map((place) => (
            <Link
              to={`/destinations/${place.slug}`}
              key={place.slug}
              className="block"
            >
              <article className="relative h-[430px] rounded-2xl overflow-hidden group cursor-pointer">
                <img
                  src={place.image}
                  alt={place.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />

                <div className="absolute top-5 left-5">
                  <span className="bg-black/40 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 text-xs text-white">
                    {place.category}
                  </span>
                </div>

                <div className="absolute bottom-0 p-7 w-full">
                  <h3 className="font-display text-3xl font-semibold mb-2">
                    {place.name}
                  </h3>

                  <p className="flex items-center gap-2 text-white/70 text-sm mb-3">
                    <MapPin size={15} />
                    {place.location}, Jharkhand
                  </p>

                  <p className="text-white/65 text-sm leading-6">
                    {place.description}
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-[#E5BD80] text-sm font-semibold">
                    Discover more <ArrowRight size={16} />
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </section>

      {/* FOREST BANNER */}
      <section
        className="min-h-[550px] bg-cover bg-center flex items-center px-7 md:px-20"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(8,24,15,.9), rgba(8,24,15,.3)), url('https://images.unsplash.com/photo-1448375240586-882707db888f?w=1800')`,
        }}
      >
        <div className="max-w-2xl">
          <Trees size={42} className="text-[#D9A85B] mb-7" />

          <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
            Beyond the ordinary
          </p>

          <h2 className="font-display text-4xl md:text-6xl font-semibold leading-tight mb-7">
            Some journeys are felt,
            <br />
            <em className="text-[#E5BD80]">not just seen.</em>
          </h2>

          <p className="text-white/70 text-lg leading-8">
            Walk through green forests, listen to flowing rivers,
            and experience the quiet beauty of nature.
          </p>
        </div>
      </section>

      {/* CULTURE */}
      <section id="culture" className="px-7 md:px-16 py-24">
        <div className="mb-14">
          <p className="text-[#D9A85B] uppercase tracking-[4px] text-xs mb-5">
            Stories and traditions
          </p>

          <h2 className="font-display text-4xl md:text-6xl font-semibold">
            Experience the <em className="text-[#E5BD80]">culture.</em>
          </h2>

          <p className="text-white/55 text-lg mt-5 max-w-xl leading-7">
            Meet the people, explore traditional crafts and discover
            the cultural identity of Jharkhand.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {culture.map((item) => (
            <article key={item.title} className="group">
              <div className="h-[340px] overflow-hidden rounded-2xl mb-6">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                />
              </div>

              <h3 className="font-display text-2xl font-semibold mb-3">
                {item.title}
              </h3>

              <p className="text-white/55 text-base leading-7">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* EXPERIENCES */}
      <section id="experiences" className="bg-[#1C3022] px-7 md:px-16 py-24">
        <p className="text-[#D9A85B] uppercase tracking-[4px] text-xs mb-5">
          Your journey, your way
        </p>

        <h2 className="font-display text-4xl md:text-6xl font-semibold mb-14">
          Find your kind of <em className="text-[#E5BD80]">adventure.</em>
        </h2>

        <div className="grid md:grid-cols-3 gap-12">
          <div>
            <Mountain className="text-[#D9A85B] mb-6" size={40} />
            <h3 className="font-display text-2xl font-semibold mb-4">
              Mountain Trails
            </h3>
            <p className="text-white/55 text-base leading-7">
              Escape into the hills and discover breathtaking views.
            </p>
          </div>

          <div>
            <Waves className="text-[#D9A85B] mb-6" size={40} />
            <h3 className="font-display text-2xl font-semibold mb-4">
              Waterfall Escapes
            </h3>
            <p className="text-white/55 text-base leading-7">
              Find your way to hidden waterfalls and flowing rivers.
            </p>
          </div>

          <div>
            <Palette className="text-[#D9A85B] mb-6" size={40} />
            <h3 className="font-display text-2xl font-semibold mb-4">
              Cultural Discovery
            </h3>
            <p className="text-white/55 text-base leading-7">
              Experience the art, traditions and heritage of local communities.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="px-7 md:px-16 py-12 flex flex-col md:flex-row justify-between gap-5">
        <h2 className="font-display text-3xl font-semibold tracking-widest">
          JATRA<span className="text-[#D9A85B]">.</span>
        </h2>

        <div className="flex flex-wrap items-center gap-5 text-sm">
          <Link
            to="/workspace"
            className="text-[#E5BD80] transition hover:text-white"
          >
            Local Workspace
          </Link>

          <Link
            to="/rewards"
            className="text-[#E5BD80] transition hover:text-white"
          >
            Sustainability Rewards
          </Link>

          {currentUser && (
            <Link
              to="/profile"
              className="text-white/60 transition hover:text-[#E5BD80]"
            >
              My Profile
            </Link>
          )}

          {currentUser && accountRole === "vendor" && (
            <Link
              to="/vendor/dashboard"
              className="text-white/60 transition hover:text-[#E5BD80]"
            >
              Vendor Dashboard
            </Link>
          )}
        </div>

        <p className="text-white/50 text-sm">
          Discover. Experience. Remember.
        </p>

        <p className="text-white/40 text-sm">© JATRA</p>
      </footer>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/destinations/:slug" element={<DestinationPage />} />
        <Route path="/plan" element={<TripPlanner />} />

        <Route path="/login" element={<AuthPage />} />
        <Route path="/signup" element={<AuthPage />} />

        <Route path="/rewards" element={<RewardsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/workspace" element={<LocalWorkspace />} />

        <Route
          path="/vendor/dashboard"
          element={<VendorRoute />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <GuidedTour />
      <ChatbotWidget />
    </BrowserRouter>
  );
}

export default App;
