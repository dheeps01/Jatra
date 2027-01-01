
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

import {
  Store,
  Eye,
  Heart,
  Package,
  MessageSquare,
  MapPin,
  Plus,
  Trash2,
  Save,
  LogOut,
  ArrowLeft,
  LoaderCircle,
  ImagePlus,
  RefreshCw,
} from "lucide-react";

const API = "https://jatra-9isf.onrender.com";

const emptyBusiness = {
  business_name: "",
  category: "Art & Handicrafts",
  location: "",
  description: "",
  contact: "",
  image_url: "",
};

const emptyProduct = {
  name: "",
  description: "",
  price: "",
  image_url: "",
};

const categories = [
  "Art & Handicrafts",
  "Eco-Friendly Products",
  "Local Experiences",
  "Food & Cuisine",
  "Accommodation",
  "Other",
];

export default function VendorDashboard({ userId }) {
  const navigate = useNavigate();

  const [business, setBusiness] = useState(emptyBusiness);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({
    views: 0,
    likes: 0,
    products: 0,
    enquiries: 0,
  });
  const [enquiries, setEnquiries] = useState([]);

  const [productForm, setProductForm] = useState(emptyProduct);
  const [showProductForm, setShowProductForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingProduct, setAddingProduct] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [dashboardResponse, productsResponse] = await Promise.all([
        fetch(`${API}/api/vendor-portal/dashboard/${userId}`),
        fetch(`${API}/api/vendor-portal/products/${userId}`),
      ]);

      if (!dashboardResponse.ok || !productsResponse.ok) {
        throw new Error("Unable to load your vendor dashboard.");
      }

      const dashboardData = await dashboardResponse.json();
      const productsData = await productsResponse.json();

      setBusiness({
        ...emptyBusiness,
        ...(dashboardData.business || {}),
      });

      setStats(dashboardData.stats || stats);
      setEnquiries(dashboardData.recent_enquiries || []);
      setProducts(productsData || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) loadDashboard();
  }, [userId]);

  const updateBusinessField = (field, value) => {
    setBusiness((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateProductField = (field, value) => {
    setProductForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const saveBusiness = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API}/api/vendor-portal/business/${userId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(business),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not save business profile.");
      }

      setMessage("Business profile saved successfully.");
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const addProduct = async (event) => {
    event.preventDefault();
    setAddingProduct(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API}/api/vendor-portal/products/${userId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not add product.");
      }

      setProductForm(emptyProduct);
      setShowProductForm(false);
      setMessage("Product added successfully.");
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingProduct(false);
    }
  };

  const deleteProduct = async (productId) => {
    if (!window.confirm("Delete this listing?")) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API}/api/vendor-portal/products/${userId}/${productId}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not delete product.");
      }

      setMessage("Listing deleted.");
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#101D16] text-white flex items-center justify-center gap-3">
        <LoaderCircle className="animate-spin text-[#D9A85B]" />
        Loading vendor dashboard...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#101D16] text-white">
      {/* HEADER */}
      <header className="border-b border-white/10 bg-[#14251A]">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex flex-wrap justify-between items-center gap-4">
          <div>
            <Link to="/" className="font-display text-3xl tracking-widest">
              JATRA<span className="text-[#D9A85B]">.</span>
            </Link>
            <p className="text-white/45 text-xs tracking-[3px] mt-1">
              VENDOR WORKSPACE
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/workspace"
              className="flex items-center gap-2 text-sm text-white/70 hover:text-[#E5BD80]"
            >
              <ArrowLeft size={16} />
              Marketplace
            </Link>

            <button
              onClick={loadDashboard}
              className="p-2.5 rounded-full border border-white/15 hover:border-[#D9A85B]"
              title="Refresh dashboard"
            >
              <RefreshCw size={17} />
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-full bg-[#D9A85B] text-[#17241A] px-4 py-2.5 text-sm font-semibold hover:bg-white transition"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        {/* INTRO */}
        <section className="mb-10">
          <p className="text-[#D9A85B] uppercase tracking-[4px] text-xs mb-3">
            Your business, your growth
          </p>

          <h1 className="font-display text-4xl md:text-6xl">
            Vendor <em className="text-[#E5BD80]">Dashboard.</em>
          </h1>

          <p className="text-white/55 mt-4 max-w-2xl leading-7">
            Manage your local business, showcase your products and connect
            with travellers exploring Jharkhand.
          </p>
        </section>

        {message && (
          <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 px-5 py-3 text-green-300 text-sm">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* STATISTICS */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {[
            {
              label: "Profile Views",
              value: stats.views,
              icon: Eye,
            },
            {
              label: "Likes Received",
              value: stats.likes,
              icon: Heart,
            },
            {
              label: "Active Listings",
              value: stats.products,
              icon: Package,
            },
            {
              label: "Enquiries",
              value: stats.enquiries,
              icon: MessageSquare,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.label}
                className="bg-[#1C3022] border border-white/10 rounded-2xl p-5 md:p-7"
              >
                <div className="flex justify-between items-center mb-5">
                  <span className="text-white/55 text-sm">{item.label}</span>
                  <Icon className="text-[#D9A85B]" size={21} />
                </div>

                <p className="text-3xl md:text-4xl font-semibold">
                  {item.value ?? 0}
                </p>
              </article>
            );
          })}
        </section>

        {/* BUSINESS PROFILE */}
        <section className="bg-[#1C3022] border border-white/10 rounded-2xl p-6 md:p-9 mb-10">
          <div className="flex items-center gap-3 mb-7">
            <div className="w-11 h-11 rounded-xl bg-[#D9A85B]/15 flex items-center justify-center">
              <Store className="text-[#D9A85B]" />
            </div>

            <div>
              <h2 className="font-display text-3xl">Business Profile</h2>
              <p className="text-white/45 text-sm">
                This information will appear in the public marketplace.
              </p>
            </div>
          </div>

          <form onSubmit={saveBusiness} className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm text-white/65 mb-2">
                Business name *
              </label>
              <input
                required
                value={business.business_name}
                onChange={(e) =>
                  updateBusinessField("business_name", e.target.value)
                }
                placeholder="e.g. Sohrai Art Studio"
                className="w-full bg-[#101D16] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Business category
              </label>
              <select
                value={business.category}
                onChange={(e) =>
                  updateBusinessField("category", e.target.value)
                }
                className="w-full bg-[#101D16] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B]"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Location *
              </label>
              <input
                required
                value={business.location}
                onChange={(e) =>
                  updateBusinessField("location", e.target.value)
                }
                placeholder="e.g. Hazaribagh, Jharkhand"
                className="w-full bg-[#101D16] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Contact details
              </label>
              <input
                value={business.contact}
                onChange={(e) =>
                  updateBusinessField("contact", e.target.value)
                }
                placeholder="Phone number or business email"
                className="w-full bg-[#101D16] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Business image URL
              </label>
              <input
                value={business.image_url}
                onChange={(e) =>
                  updateBusinessField("image_url", e.target.value)
                }
                placeholder="https://..."
                className="w-full bg-[#101D16] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Business description
              </label>
              <textarea
                rows={4}
                value={business.description}
                onChange={(e) =>
                  updateBusinessField("description", e.target.value)
                }
                placeholder="Tell travellers about your business, products or experiences..."
                className="w-full bg-[#101D16] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B] resize-y"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-[#D9A85B] text-[#17241A] rounded-full px-7 py-3 font-semibold hover:bg-white transition disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving..." : "Save Business Profile"}
              </button>
            </div>
          </form>
        </section>

        {/* PRODUCTS */}
        <section className="bg-[#1C3022] border border-white/10 rounded-2xl p-6 md:p-9 mb-10">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-7">
            <div>
              <h2 className="font-display text-3xl">Products & Listings</h2>
              <p className="text-white/45 text-sm mt-1">
                Add products, crafts, services or local experiences.
              </p>
            </div>

            <button
              onClick={() => setShowProductForm((previous) => !previous)}
              className="inline-flex items-center gap-2 bg-[#D9A85B] text-[#17241A] rounded-full px-5 py-3 font-semibold text-sm hover:bg-white transition"
            >
              <Plus size={17} />
              Add Listing
            </button>
          </div>

          {showProductForm && (
            <form
              onSubmit={addProduct}
              className="bg-[#101D16] border border-white/10 rounded-xl p-5 md:p-6 mb-7 grid md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm text-white/65 mb-2">
                  Listing name *
                </label>
                <input
                  required
                  value={productForm.name}
                  onChange={(e) => updateProductField("name", e.target.value)}
                  placeholder="e.g. Hand-painted Sohrai artwork"
                  className="w-full bg-[#1C3022] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B]"
                />
              </div>

              <div>
                <label className="block text-sm text-white/65 mb-2">
                  Price
                </label>
                <input
                  value={productForm.price}
                  onChange={(e) => updateProductField("price", e.target.value)}
                  placeholder="e.g. ₹500"
                  className="w-full bg-[#1C3022] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm text-white/65 mb-2">
                  Image URL
                </label>
                <input
                  value={productForm.image_url}
                  onChange={(e) =>
                    updateProductField("image_url", e.target.value)
                  }
                  placeholder="https://..."
                  className="w-full bg-[#1C3022] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm text-white/65 mb-2">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) =>
                    updateProductField("description", e.target.value)
                  }
                  placeholder="Describe your listing..."
                  className="w-full bg-[#1C3022] border border-white/15 rounded-xl px-4 py-3 outline-none focus:border-[#D9A85B] resize-y"
                />
              </div>

              <div className="md:col-span-2 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={addingProduct}
                  className="bg-[#D9A85B] text-[#17241A] rounded-full px-6 py-3 font-semibold text-sm hover:bg-white transition disabled:opacity-60"
                >
                  {addingProduct ? "Adding..." : "Save Listing"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="border border-white/20 rounded-full px-6 py-3 text-sm hover:border-[#D9A85B]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {products.length === 0 ? (
            <div className="border border-dashed border-white/20 rounded-xl p-10 text-center">
              <ImagePlus className="mx-auto text-[#D9A85B] mb-4" size={35} />
              <p className="text-white/75 font-medium">
                No listings added yet.
              </p>
              <p className="text-white/40 text-sm mt-2">
                Your products and experiences will appear here.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="bg-[#101D16] border border-white/10 rounded-xl overflow-hidden"
                >
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-44 object-cover"
                    />
                  ) : (
                    <div className="w-full h-44 bg-[#263D2C] flex items-center justify-center">
                      <Package size={38} className="text-[#D9A85B]" />
                    </div>
                  )}

                  <div className="p-5">
                    <h3 className="font-display text-2xl">
                      {product.name}
                    </h3>

                    {product.price && (
                      <p className="text-[#E5BD80] mt-2">{product.price}</p>
                    )}

                    <p className="text-white/50 text-sm mt-3 leading-6">
                      {product.description || "No description provided."}
                    </p>

                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="mt-5 flex items-center gap-2 text-red-300 text-sm hover:text-red-200"
                    >
                      <Trash2 size={15} />
                      Delete listing
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* ENQUIRIES */}
        <section className="bg-[#1C3022] border border-white/10 rounded-2xl p-6 md:p-9">
          <div className="flex items-center gap-3 mb-7">
            <div className="w-11 h-11 rounded-xl bg-[#D9A85B]/15 flex items-center justify-center">
              <MessageSquare className="text-[#D9A85B]" />
            </div>

            <div>
              <h2 className="font-display text-3xl">Customer Enquiries</h2>
              <p className="text-white/45 text-sm">
                Messages submitted by travellers interested in your business.
              </p>
            </div>
          </div>

          {enquiries.length === 0 ? (
            <div className="border border-dashed border-white/20 rounded-xl p-9 text-center">
              <MessageSquare
                className="mx-auto text-[#D9A85B] mb-4"
                size={32}
              />
              <p className="text-white/65">No enquiries received yet.</p>
              <p className="text-white/40 text-sm mt-2">
                Customer messages will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {enquiries.map((enquiry) => (
                <article
                  key={enquiry.id}
                  className="bg-[#101D16] border border-white/10 rounded-xl p-5"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="font-semibold">
                      {enquiry.customer_name}
                    </h3>
                    <span className="text-white/35 text-xs">
                      {enquiry.created_at
                        ? new Date(enquiry.created_at + "Z").toLocaleString()
                        : ""}
                    </span>
                  </div>

                  <p className="text-[#E5BD80] text-sm mt-1">
                    {enquiry.customer_email}
                  </p>

                  <p className="text-white/65 text-sm leading-7 mt-4">
                    {enquiry.message}
                  </p>

                  <a
                    href={`mailto:${enquiry.customer_email}?subject=${encodeURIComponent(
                      "Regarding your JATRA enquiry"
                    )}`}
                    className="inline-block mt-4 text-sm text-[#D9A85B] hover:text-white"
                  >
                    Reply by email →
                  </a>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="text-center text-white/35 text-xs py-10">
          JATRA Local Workspace · Supporting local businesses in Jharkhand
        </footer>
      </div>
    </main>
  );
}
