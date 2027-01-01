
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { auth } from "../firebase";
import {
    ArrowLeft,
    ArrowRight,
    Search,
    MapPin,
    Store,
    Palette,
    Leaf,
    Utensils,
    Compass,
    Sparkles,
    X,
    Package,
    Phone,
    ChevronRight,
    LoaderCircle,
    Heart,
    Send,
    Eye,
    Mail,
} from "lucide-react";

const API_URL = "https://jatra-9isf.onrender.com/api/vendor-portal";

const categories = [
    { name: "All", icon: Compass },
    { name: "Art & Handicrafts", icon: Palette },
    { name: "Eco-Friendly Products", icon: Leaf },
    { name: "Local Experiences", icon: Sparkles },
    { name: "Food & Cuisine", icon: Utensils },
];

const fallbackImages = {
    "Art & Handicrafts":
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=900",
    "Eco-Friendly Products":
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=900",
    "Local Experiences":
        "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=900",
    "Food & Cuisine":
        "https://images.unsplash.com/photo-1547592180-85f173990554?w=900",
};

function getCategory(category = "") {
    const value = category.toLowerCase();

    if (
        value.includes("art") ||
        value.includes("craft") ||
        value.includes("handicraft")
    ) return "Art & Handicrafts";

    if (
        value.includes("eco") ||
        value.includes("sustain") ||
        value.includes("organic")
    ) return "Eco-Friendly Products";

    if (
        value.includes("food") ||
        value.includes("cuisine") ||
        value.includes("restaurant")
    ) return "Food & Cuisine";

    if (
        value.includes("experience") ||
        value.includes("tour") ||
        value.includes("stay")
    ) return "Local Experiences";

    return category || "Local Experiences";
}

function getImage(vendor) {
    return (
        vendor.image_url ||
        fallbackImages[getCategory(vendor.category)] ||
        fallbackImages["Local Experiences"]
    );
}

export default function LocalWorkspace() {
    const [vendors, setVendors] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [search, setSearch] = useState("");
    const [selectedLocation, setSelectedLocation] = useState("All");
    const [selectedVendor, setSelectedVendor] = useState(null);

    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [error, setError] = useState("");

    const [liking, setLiking] = useState(false);
    const [enquiryLoading, setEnquiryLoading] = useState(false);
    const [enquiryMessage, setEnquiryMessage] = useState("");
    const [enquiryForm, setEnquiryForm] = useState({
        customer_name: "",
        customer_email: "",
        message: "",
    });

    const currentUser = auth.currentUser;

    useEffect(() => {
        if (currentUser) {
            setEnquiryForm((previous) => ({
                ...previous,
                customer_name:
                    currentUser.displayName || previous.customer_name,
                customer_email:
                    currentUser.email || previous.customer_email,
            }));
        }
    }, [currentUser]);

    async function fetchVendors() {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/public/vendors`);

            if (!response.ok) {
                throw new Error("Could not load local vendors.");
            }

            const data = await response.json();
            setVendors(data);
        } catch (err) {
            console.error(err);
            setError(
                "Unable to load local listings. Please check whether the backend is running."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchVendors();
    }, []);

    const locations = useMemo(
        () => [
            "All",
            ...new Set(
                vendors
                    .map((vendor) => vendor.location)
                    .filter(Boolean)
            ),
        ],
        [vendors]
    );

    const filteredVendors = useMemo(() => {
        const term = search.trim().toLowerCase();

        return vendors.filter((vendor) => {
            const category = getCategory(vendor.category);

            const categoryMatch =
                selectedCategory === "All" ||
                category === selectedCategory;

            const locationMatch =
                selectedLocation === "All" ||
                vendor.location === selectedLocation;

            const searchMatch =
                !term ||
                (vendor.business_name || "").toLowerCase().includes(term) ||
                (vendor.description || "").toLowerCase().includes(term) ||
                (vendor.location || "").toLowerCase().includes(term) ||
                (vendor.category || "").toLowerCase().includes(term);

            return categoryMatch && locationMatch && searchMatch;
        });
    }, [vendors, selectedCategory, selectedLocation, search]);

    async function openVendor(vendor) {
        setSelectedVendor({
            ...vendor,
            products: [],
        });

        setDetailLoading(true);
        setEnquiryMessage("");

        try {
            const response = await fetch(
                `${API_URL}/public/vendors/${vendor.user_id}`
            );

            if (!response.ok) {
                throw new Error("Could not load vendor details.");
            }

            const data = await response.json();

            setSelectedVendor(data);

            setVendors((previous) =>
                previous.map((item) =>
                    item.user_id === vendor.user_id
                        ? {
                              ...item,
                              views: data.views,
                              likes: data.likes,
                          }
                        : item
                )
            );
        } catch (err) {
            console.error(err);
            setEnquiryMessage("Unable to load the vendor's full profile.");
        } finally {
            setDetailLoading(false);
        }
    }

    async function toggleLike() {
        if (!currentUser) {
            setEnquiryMessage("Please sign in to like a local business.");
            return;
        }

        if (!selectedVendor || liking) return;

        try {
            setLiking(true);

            const response = await fetch(
                `${API_URL}/public/vendors/${selectedVendor.user_id}/like`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        user_id: currentUser.uid,
                    }),
                }
            );

            if (!response.ok) {
                throw new Error("Could not update like.");
            }

            const data = await response.json();

            setSelectedVendor((previous) => ({
                ...previous,
                likes: data.likes,
                liked: data.liked,
            }));

            setVendors((previous) =>
                previous.map((vendor) =>
                    vendor.user_id === selectedVendor.user_id
                        ? { ...vendor, likes: data.likes }
                        : vendor
                )
            );
        } catch (err) {
            console.error(err);
            setEnquiryMessage("Could not update your like. Please try again.");
        } finally {
            setLiking(false);
        }
    }

    async function sendEnquiry(e) {
        e.preventDefault();

        if (!selectedVendor) return;

        if (!enquiryForm.customer_name.trim() ||
            !enquiryForm.customer_email.trim() ||
            !enquiryForm.message.trim()) {
            setEnquiryMessage("Please complete all enquiry fields.");
            return;
        }

        try {
            setEnquiryLoading(true);
            setEnquiryMessage("");

            const response = await fetch(
                `${API_URL}/public/vendors/${selectedVendor.user_id}/enquiry`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        customer_id: currentUser?.uid || "",
                        customer_name: enquiryForm.customer_name,
                        customer_email: enquiryForm.customer_email,
                        message: enquiryForm.message,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Could not send enquiry.");
            }

            setEnquiryMessage("Your enquiry has been sent successfully!");
            setEnquiryForm((previous) => ({
                ...previous,
                message: "",
            }));
        } catch (err) {
            console.error(err);
            setEnquiryMessage(err.message || "Unable to send enquiry.");
        } finally {
            setEnquiryLoading(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#101D16] text-[#F5EBD9]">
            {/* Hero */}
            <section className="relative overflow-hidden border-b border-[#D9A85B]/15">
                <div className="absolute inset-0 opacity-20">
                    <img
                        src="https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1800"
                        alt=""
                        className="h-full w-full object-cover"
                    />
                </div>

                <div className="absolute inset-0 bg-gradient-to-b from-[#101D16]/65 via-[#101D16]/85 to-[#101D16]" />

                <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-10 md:px-12 md:pb-28">
                    <Link
                        to="/"
                        className="mb-12 inline-flex items-center gap-2 text-sm text-[#E5BD80]/75 transition hover:text-[#E5BD80]"
                    >
                        <ArrowLeft size={17} />
                        Back to JATRA
                    </Link>

                    <p className="mb-5 text-xs uppercase tracking-[0.35em] text-[#D9A85B]">
                        Discover · Connect · Support Local
                    </p>

                    <h1 className="max-w-3xl font-serif text-5xl leading-tight md:text-7xl">
                        The people behind
                        <span className="block italic text-[#E5BD80]">
                            Jharkhand.
                        </span>
                    </h1>

                    <p className="mt-6 max-w-xl text-base leading-8 text-[#E8DDCB]/70">
                        Discover local artisans, sustainable products, regional
                        cuisine and authentic experiences. Explore the communities
                        that make every journey meaningful.
                    </p>

                    <div className="mt-10 flex flex-wrap gap-4">
                        <a
                            href="#discover"
                            className="inline-flex items-center gap-3 rounded-full bg-[#D9A85B] px-7 py-3.5 text-sm font-semibold text-[#101D16] transition hover:bg-[#E5BD80]"
                        >
                            Explore local listings
                            <ArrowRight size={17} />
                        </a>

                        <a
                            href="#discover"
                            className="flex items-center gap-2 rounded-full border border-[#E5BD80]/25 px-5 py-3 text-sm text-[#E5BD80]/80 transition hover:border-[#D9A85B] hover:bg-[#D9A85B]/10"
                        >
                            <Store size={16} />
                            Community directory
                        </a>
                    </div>
                </div>
            </section>

            {/* Introduction */}
            <section className="mx-auto max-w-7xl px-6 py-14 md:px-12">
                <div className="grid gap-8 md:grid-cols-3">
                    <div>
                        <p className="text-xs uppercase tracking-[0.25em] text-[#D9A85B]">
                            More than tourism
                        </p>
                        <h2 className="mt-4 font-serif text-3xl leading-snug">
                            Travel closer to the culture.
                        </h2>
                    </div>

                    <p className="text-sm leading-8 text-[#E8DDCB]/65 md:col-span-2">
                        Every destination has stories beyond its landscapes.
                        Meet the makers, discover traditional crafts and explore
                        local experiences that help visitors connect with the
                        region and its people.
                    </p>
                </div>
            </section>

            {/* Discovery */}
            <section
                id="discover"
                className="mx-auto max-w-7xl px-6 pb-24 md:px-12"
            >
                <div className="mb-9">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#D9A85B]">
                        The local directory
                    </p>
                    <h2 className="mt-3 font-serif text-4xl">
                        Discover local treasures
                    </h2>
                    <p className="mt-3 text-sm text-[#E8DDCB]/55">
                        Find people, products and experiences across Jharkhand.
                    </p>
                </div>

                {/* Search and location */}
                <div className="mb-7 grid gap-4 md:grid-cols-[1fr_230px]">
                    <div className="flex items-center gap-3 rounded-xl border border-[#E5BD80]/15 bg-[#1C3022] px-5 py-4">
                        <Search size={19} className="text-[#D9A85B]" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search artisans, crafts, food or places..."
                            className="w-full bg-transparent text-sm text-[#F5EBD9] outline-none placeholder:text-[#E8DDCB]/35"
                        />
                        {search && (
                            <button onClick={() => setSearch("")}>
                                <X size={17} className="text-[#E5BD80]" />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[#E5BD80]/15 bg-[#1C3022] px-5 py-4">
                        <MapPin size={18} className="shrink-0 text-[#D9A85B]" />
                        <select
                            value={selectedLocation}
                            onChange={(e) => setSelectedLocation(e.target.value)}
                            className="w-full bg-transparent text-sm text-[#F5EBD9] outline-none"
                        >
                            {locations.map((location) => (
                                <option
                                    key={location}
                                    value={location}
                                    className="bg-[#1C3022]"
                                >
                                    {location === "All" ? "All locations" : location}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Category filters */}
                <div className="mb-10 flex flex-wrap gap-3">
                    {categories.map(({ name, icon: Icon }) => {
                        const active = selectedCategory === name;

                        return (
                            <button
                                key={name}
                                onClick={() => setSelectedCategory(name)}
                                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-xs transition ${
                                    active
                                        ? "border-[#D9A85B] bg-[#D9A85B] text-[#101D16]"
                                        : "border-[#E5BD80]/20 text-[#E5BD80]/75 hover:border-[#D9A85B]"
                                }`}
                            >
                                <Icon size={15} />
                                {name}
                            </button>
                        );
                    })}
                </div>

                {/* Results heading */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h3 className="font-serif text-2xl">Local discoveries</h3>
                        <p className="mt-1 text-xs text-[#E8DDCB]/45">
                            {filteredVendors.length} listings found
                        </p>
                    </div>

                    <span className="text-xs uppercase tracking-widest text-[#D9A85B]/70">
                        Jharkhand
                    </span>
                </div>

                {loading && (
                    <div className="flex items-center justify-center gap-3 py-20 text-[#E5BD80]">
                        <LoaderCircle className="animate-spin" size={22} />
                        Loading local listings...
                    </div>
                )}

                {!loading && error && (
                    <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-8 text-center">
                        <p className="text-sm text-red-300">{error}</p>
                        <button
                            onClick={fetchVendors}
                            className="mt-4 text-sm text-[#E5BD80] underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {!loading && !error && filteredVendors.length === 0 && (
                    <div className="rounded-xl border border-[#E5BD80]/15 bg-[#1C3022] px-6 py-16 text-center">
                        <Search className="mx-auto mb-4 text-[#D9A85B]" size={30} />
                        <h3 className="font-serif text-2xl">No listings found</h3>
                        <p className="mt-2 text-sm text-[#E8DDCB]/50">
                            Try another search or change your filters.
                        </p>
                        <button
                            onClick={() => {
                                setSearch("");
                                setSelectedCategory("All");
                                setSelectedLocation("All");
                            }}
                            className="mt-5 text-sm text-[#E5BD80] underline underline-offset-4"
                        >
                            Clear filters
                        </button>
                    </div>
                )}

                {!loading && !error && filteredVendors.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredVendors.map((vendor) => (
                            <article
                                key={vendor.user_id}
                                className="group overflow-hidden rounded-2xl border border-[#E5BD80]/10 bg-[#1C3022] transition duration-300 hover:-translate-y-1 hover:border-[#D9A85B]/45"
                            >
                                <div className="relative h-56 overflow-hidden bg-[#263B2B]">
                                    <img
                                        src={getImage(vendor)}
                                        alt={vendor.business_name}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-[#101D16]/70 to-transparent" />

                                    <span className="absolute bottom-4 left-4 text-xs text-white/90">
                                        <MapPin size={13} className="mr-1 inline" />
                                        {vendor.location || "Jharkhand"}
                                    </span>
                                </div>

                                <div className="p-6">
                                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#D9A85B]">
                                        {getCategory(vendor.category)}
                                    </p>

                                    <h3 className="mt-3 font-serif text-2xl">
                                        {vendor.business_name}
                                    </h3>

                                    <p className="mt-3 min-h-[60px] text-sm leading-6 text-[#E8DDCB]/55">
                                        {vendor.description || "Discover this local business and its offerings."}
                                    </p>

                                    <div className="mt-5 flex items-center gap-4 text-xs text-[#E5BD80]/65">
                                        <span className="inline-flex items-center gap-1">
                                            <Heart size={14} />
                                            {vendor.likes || 0} likes
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Eye size={14} />
                                            {vendor.views || 0} views
                                        </span>
                                    </div>

                                    <div className="mt-6 flex items-center justify-end border-t border-[#E5BD80]/10 pt-5">
                                        <button
                                            onClick={() => openVendor(vendor)}
                                            className="inline-flex items-center gap-2 text-xs text-[#F5EBD9] transition hover:text-[#E5BD80]"
                                        >
                                            Explore
                                            <ChevronRight size={15} />
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {/* Community message */}
            <section className="border-t border-[#D9A85B]/15 bg-[#16251B] px-6 py-20 text-center">
                <p className="text-xs uppercase tracking-[0.3em] text-[#D9A85B]">
                    Supporting local communities
                </p>

                <h2 className="mx-auto mt-5 max-w-2xl font-serif text-4xl leading-tight md:text-5xl">
                    Every local connection makes a journey richer.
                </h2>

                <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#E8DDCB]/55">
                    JATRA brings travellers and local communities closer
                    through meaningful discoveries and responsible tourism.
                </p>

                <Link
                    to="/rewards"
                    className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#D9A85B]/40 px-6 py-3 text-sm text-[#E5BD80] transition hover:bg-[#D9A85B] hover:text-[#101D16]"
                >
                    Explore sustainability rewards
                    <ArrowRight size={16} />
                </Link>
            </section>

            {/* Vendor detail modal */}
            {selectedVendor && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedVendor(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={selectedVendor.business_name}
                        className="relative my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D9A85B]/25 bg-[#16251B] shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedVendor(null)}
                            aria-label="Close details"
                            className="absolute right-4 top-4 z-10 rounded-full bg-[#101D16]/80 p-2 text-white"
                        >
                            <X size={19} />
                        </button>

                        <img
                            src={getImage(selectedVendor)}
                            alt={selectedVendor.business_name}
                            className="h-64 w-full object-cover"
                        />

                        <div className="p-7 md:p-9">
                            <p className="text-xs uppercase tracking-[0.25em] text-[#D9A85B]">
                                {getCategory(selectedVendor.category)}
                            </p>

                            <h2 className="mt-3 font-serif text-3xl">
                                {selectedVendor.business_name}
                            </h2>

                            <p className="mt-3 flex items-center gap-2 text-sm text-[#E5BD80]/70">
                                <MapPin size={15} />
                                {selectedVendor.location}
                            </p>

                            <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-[#E5BD80]/70">
                                <span className="flex items-center gap-2">
                                    <Eye size={15} />
                                    {selectedVendor.views || 0} views
                                </span>
                                <span className="flex items-center gap-2">
                                    <Heart size={15} />
                                    {selectedVendor.likes || 0} likes
                                </span>
                            </div>

                            <p className="mt-6 text-sm leading-7 text-[#E8DDCB]/70">
                                {selectedVendor.description}
                            </p>

                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <button
                                    onClick={toggleLike}
                                    disabled={liking}
                                    className="inline-flex items-center gap-2 rounded-full border border-[#D9A85B]/40 px-5 py-3 text-sm text-[#E5BD80] transition hover:bg-[#D9A85B]/10 disabled:opacity-50"
                                >
                                    <Heart
                                        size={16}
                                        fill={selectedVendor.liked ? "currentColor" : "none"}
                                    />
                                    {liking ? "Updating..." : "Like business"}
                                </button>

                                {selectedVendor.contact && (
                                    <a
                                        href={`tel:${selectedVendor.contact}`}
                                        className="inline-flex items-center gap-2 rounded-full bg-[#D9A85B] px-5 py-3 text-sm font-semibold text-[#101D16]"
                                    >
                                        <Phone size={16} />
                                        Contact vendor
                                    </a>
                                )}
                            </div>

                            <div className="mt-8 border-t border-[#E5BD80]/15 pt-7">
                                <h3 className="font-serif text-xl">
                                    Products & offerings
                                </h3>

                                {detailLoading ? (
                                    <div className="flex items-center gap-2 py-8 text-sm text-[#E5BD80]">
                                        <LoaderCircle size={18} className="animate-spin" />
                                        Loading showcase...
                                    </div>
                                ) : selectedVendor.products?.length > 0 ? (
                                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                        {selectedVendor.products.map((product) => (
                                            <div
                                                key={product.id}
                                                className="overflow-hidden rounded-xl border border-[#E5BD80]/15 bg-[#1C3022]"
                                            >
                                                {product.image_url && (
                                                    <img
                                                        src={product.image_url}
                                                        alt={product.name}
                                                        className="h-36 w-full object-cover"
                                                    />
                                                )}
                                                <div className="p-4">
                                                    <h4 className="font-serif text-lg">
                                                        {product.name}
                                                    </h4>
                                                    {product.description && (
                                                        <p className="mt-2 text-xs leading-6 text-[#E8DDCB]/60">
                                                            {product.description}
                                                        </p>
                                                    )}
                                                    {product.price && (
                                                        <p className="mt-3 text-xs text-[#E5BD80]">
                                                            {product.price}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="mt-4 text-sm text-[#E8DDCB]/45">
                                        This vendor has not added any showcase items yet.
                                    </p>
                                )}
                            </div>

                            {/* Enquiry form */}
                            <div className="mt-8 border-t border-[#E5BD80]/15 pt-7">
                                <h3 className="font-serif text-xl">
                                    Send an enquiry
                                </h3>
                                <p className="mt-2 text-xs leading-6 text-[#E8DDCB]/50">
                                    Interested in learning more? Send a message directly to this local business.
                                </p>

                                <form onSubmit={sendEnquiry} className="mt-5 space-y-4">
                                    <input
                                        type="text"
                                        placeholder="Your name"
                                        value={enquiryForm.customer_name}
                                        onChange={(e) =>
                                            setEnquiryForm({
                                                ...enquiryForm,
                                                customer_name: e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full rounded-lg border border-[#E5BD80]/15 bg-[#1C3022] px-4 py-3 text-sm text-[#F5EBD9] outline-none placeholder:text-[#E8DDCB]/35 focus:border-[#D9A85B]"
                                    />

                                    <input
                                        type="email"
                                        placeholder="Your email"
                                        value={enquiryForm.customer_email}
                                        onChange={(e) =>
                                            setEnquiryForm({
                                                ...enquiryForm,
                                                customer_email: e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full rounded-lg border border-[#E5BD80]/15 bg-[#1C3022] px-4 py-3 text-sm text-[#F5EBD9] outline-none placeholder:text-[#E8DDCB]/35 focus:border-[#D9A85B]"
                                    />

                                    <textarea
                                        placeholder="Write your enquiry..."
                                        rows={4}
                                        value={enquiryForm.message}
                                        onChange={(e) =>
                                            setEnquiryForm({
                                                ...enquiryForm,
                                                message: e.target.value,
                                            })
                                        }
                                        required
                                        className="w-full resize-none rounded-lg border border-[#E5BD80]/15 bg-[#1C3022] px-4 py-3 text-sm text-[#F5EBD9] outline-none placeholder:text-[#E8DDCB]/35 focus:border-[#D9A85B]"
                                    />

                                    <button
                                        type="submit"
                                        disabled={enquiryLoading}
                                        className="inline-flex items-center gap-2 rounded-full bg-[#D9A85B] px-6 py-3 text-sm font-semibold text-[#101D16] transition hover:bg-[#E5BD80] disabled:opacity-50"
                                    >
                                        {enquiryLoading ? (
                                            <LoaderCircle size={16} className="animate-spin" />
                                        ) : (
                                            <Send size={16} />
                                        )}
                                        {enquiryLoading ? "Sending..." : "Send enquiry"}
                                    </button>
                                </form>

                                {enquiryMessage && (
                                    <p className="mt-4 text-sm text-[#E5BD80]">
                                        {enquiryMessage}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
