
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats
} from "html5-qrcode";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import taraReward from "../assets/tara-reward.png";

const API = "https://jatra-9isf.onrender.com";

export default function RewardsPage() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [points, setPoints] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const scannerRef = useRef(null);
  const processingRef = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    loadRewards();
  }, [user]);

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner) {
        if (scanner.isScanning) {
          scanner.stop()
            .then(() => scanner.clear())
            .catch(() => {});
        } else {
          try {
            scanner.clear();
          } catch {}
        }
      }
    };
  }, []);

  async function loadRewards() {
    if (!user) return;

    setLoading(true);

    try {
      const [balanceResponse, historyResponse] =
        await Promise.all([
          fetch(`${API}/api/rewards/balance/${user.uid}`),
          fetch(`${API}/api/rewards/history/${user.uid}`)
        ]);

      if (!balanceResponse.ok || !historyResponse.ok) {
        throw new Error("Could not load rewards.");
      }

      const balanceData = await balanceResponse.json();
      const historyData = await historyResponse.json();

      setPoints(balanceData.points || 0);
      setHistory(historyData.history || []);
    } catch (error) {
      setMessage(error.message || "Unable to load rewards.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function stopScanner() {
    const scanner = scannerRef.current;

    if (!scanner) return;

    try {
      if (scanner.isScanning) {
        await scanner.stop();
      }

      await scanner.clear();
    } catch (error) {
      console.log("Scanner cleanup:", error);
    }

    scannerRef.current = null;
    setScanning(false);
  }

  async function handleScan(decodedText) {
    if (processingRef.current || !user) return;

    processingRef.current = true;
    setMessage("QR detected. Verifying your reward...");
    setMessageType("success");

    await stopScanner();

    try {
      const response = await fetch(`${API}/api/rewards/scan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_id: user.uid,
          qr_token: decodedText
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "QR verification failed.");
      }

      setMessage(
        `${data.message} You earned ${data.points_earned} points at ${data.vendor}!`
      );
      setMessageType("success");

      await loadRewards();
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      processingRef.current = false;
    }
  }

  async function startScanner() {
    if (!user || scannerRef.current) return;

    setMessage("Starting camera...");
    setMessageType("success");

    let scanner = null;

    try {
      const devices = await Html5Qrcode.getCameras();

      if (!devices || devices.length === 0) {
        throw new Error("No camera detected.");
      }

      setCameras(devices);

      const preferredCamera =
        devices.find((camera) =>
          /back|rear|environment|world/i.test(camera.label || "")
        ) || devices[devices.length - 1];

      const cameraId =
        selectedCamera &&
        devices.some((camera) => camera.id === selectedCamera)
          ? selectedCamera
          : preferredCamera.id;

      setSelectedCamera(cameraId);

      scanner = new Html5Qrcode("jatra-qr-reader", {
        verbose: false,
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE
        ],
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true
        }
      });

      scannerRef.current = scanner;

      await scanner.start(
        cameraId,
        {
          fps: 15,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const side = Math.floor(
              Math.min(viewfinderWidth, viewfinderHeight) * 0.75
            );

            return {
              width: Math.min(side, 320),
              height: Math.min(side, 320)
            };
          },
          aspectRatio: 1.0,
          disableFlip: false
        },
        handleScan,
        () => {}
      );

      setScanning(true);
      setMessage(
        "Camera active. Hold the QR code steady, fill the scan box, and move it slowly closer or farther until it focuses."
      );
      setMessageType("success");
    } catch (error) {
      console.error("Camera startup error:", error);

      if (scanner) {
        try {
          if (scanner.isScanning) {
            await scanner.stop();
          }
          await scanner.clear();
        } catch (cleanupError) {
          console.error("Cleanup error:", cleanupError);
        }
      }

      scannerRef.current = null;
      setScanning(false);

      setMessage(
        error.message ||
        "Unable to start camera. Check camera permissions."
      );
      setMessageType("error");
    }
  }

  if (authLoading) {
    return (
      <div style={styles.center}>
        Loading JATRA Rewards...
      </div>
    );
  }

  if (!user) {
    return (
      <div style={styles.center}>
        <div style={styles.authCard}>
          <div style={{ fontSize: 42 }}>🌿</div>

          <h1 style={styles.heading}>JATRA Rewards</h1>

          <p style={styles.muted}>
            Sign in to earn points through sustainable
            travel choices and support local communities.
          </p>

          <Link to="/login" style={styles.primaryButton}>
            Login to Continue
          </Link>

          <p style={styles.muted}>
            Don't have an account?{" "}
            <Link to="/signup" style={styles.goldLink}>
              Sign up
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <Link to="/" style={styles.backLink}>
          ← Back to JATRA
        </Link>

        <header style={styles.header}>
          <p style={styles.eyebrow}>
            TRAVEL RESPONSIBLY · MAKE AN IMPACT
          </p>

          <h1 style={styles.heading}>
            Sustainability <em>Rewards</em>
          </h1>

          <p style={styles.muted}>
            Every sustainable choice makes a difference.
            Support local artisans, explore responsibly and
            earn rewards along the way.
          </p>
        </header>

        {/* Centered TARA mascot */}
        <div style={styles.taraContainer}>
          <img
            src={taraReward}
            alt="TARA celebrating sustainable travel"
            style={styles.taraImage}
          />

          <p style={styles.taraCaption}>
            "Every green choice makes Jharkhand greener!"
          </p>
        </div>

        <section style={styles.balanceCard}>
          <div>
            <p style={styles.balanceLabel}>
              YOUR GREEN POINTS
            </p>

            <h2 style={styles.points}>
              {loading ? "..." : points}
            </h2>

            <p style={styles.balanceDescription}>
              Points earned through sustainable activities
            </p>
          </div>

          <div style={styles.leafIcon}>🌱</div>
        </section>

        <section style={styles.scanSection}>
          <div>
            <p style={styles.eyebrow}>EARN REWARDS</p>

            <h2 style={styles.sectionHeading}>
              Scan. Verify. Earn.
            </h2>

            <p style={styles.muted}>
              Visit a participating sustainable vendor and
              scan their JATRA QR code to earn points.
            </p>
          </div>

          <div style={styles.dailyLimitNotice}>
            <strong>🌿 Daily Reward Limit</strong>

            <p>
              You can earn points from each participating vendor
              only once per day. Visit the same vendor again on
              another day to earn more points!
            </p>
          </div>

          {cameras.length > 1 && (
            <select
              value={selectedCamera}
              onChange={async (e) => {
                const nextCamera = e.target.value;
                await stopScanner();
                setSelectedCamera(nextCamera);
              }}
              style={styles.cameraSelect}
            >
              {cameras.map((camera) => (
                <option key={camera.id} value={camera.id}>
                  {camera.label || "Camera"}
                </option>
              ))}
            </select>
          )}

          <div
            id="jatra-qr-reader"
            style={styles.reader}
          />

          {!scanning ? (
            <button
              onClick={startScanner}
              style={styles.primaryButton}
            >
              📷 Start QR Scanner
            </button>
          ) : (
            <button
              onClick={stopScanner}
              style={styles.secondaryButton}
            >
              Stop Camera
            </button>
          )}

          {message && (
            <div
              style={{
                ...styles.message,
                background:
                  messageType === "error"
                    ? "#512D29"
                    : "#23412D"
              }}
            >
              {message}
            </div>
          )}

          <p style={styles.smallNote}>
            Camera access is required. Please allow permission
            when your browser asks.
          </p>
        </section>

        <section style={styles.historySection}>
          <div style={styles.historyHeader}>
            <div>
              <p style={styles.eyebrow}>YOUR JOURNEY</p>

              <h2 style={styles.sectionHeading}>
                Reward History
              </h2>
            </div>

            <button
              onClick={loadRewards}
              style={styles.refreshButton}
            >
              ↻ Refresh
            </button>
          </div>

          {history.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={{ fontSize: 36 }}>🍃</div>

              <h3>No rewards yet</h3>

              <p style={styles.muted}>
                Your sustainable activities will appear here
                after your first successful QR scan.
              </p>
            </div>
          ) : (
            <div style={styles.historyList}>
              {history.map((item, index) => (
                <div
                  key={index}
                  style={styles.historyItem}
                >
                  <div style={styles.historyIcon}>🌿</div>

                  <div style={{ flex: 1 }}>
                    <strong>{item.vendor_id}</strong>

                    <p style={styles.historyDate}>
                      {new Date(item.created_at + " UTC")
                        .toLocaleString()}
                    </p>

                    <span style={styles.actionLabel}>
                      {item.action === "EARN"
                        ? "Points earned"
                        : "Points redeemed"}
                    </span>
                  </div>

                  <strong
                    style={{
                      color:
                        item.action === "EARN"
                          ? "#80C995"
                          : "#E5BD80"
                    }}
                  >
                    {item.action === "EARN" ? "+" : "-"}
                    {item.points}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section style={styles.infoCard}>
          <h2 style={styles.sectionHeading}>
            Make your journey greener 🌍
          </h2>

          <p style={styles.muted}>
            Choose local artisans, support sustainable
            businesses and help preserve Jharkhand's
            natural and cultural heritage.
          </p>

          <p style={styles.smallNote}>
            Reward redemption is coming soon.
          </p>
        </section>
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#101D16",
    color: "#F4F0E6",
    padding: "45px 20px 80px",
    fontFamily: "DM Sans, sans-serif"
  },

  container: {
    maxWidth: "850px",
    margin: "0 auto"
  },

  center: {
    minHeight: "80vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#101D16",
    color: "#F4F0E6",
    padding: 20,
    fontFamily: "DM Sans, sans-serif"
  },

  authCard: {
    background: "#1C3022",
    padding: 35,
    borderRadius: 18,
    textAlign: "center",
    maxWidth: 420
  },

  backLink: {
    color: "#E5BD80",
    textDecoration: "none",
    display: "inline-block",
    marginBottom: 35
  },

  header: {
    textAlign: "center",
    marginBottom: 35
  },

  eyebrow: {
    color: "#D9A85B",
    letterSpacing: 2,
    fontSize: 12,
    fontWeight: 700
  },

  heading: {
    fontFamily: "Cormorant Garamond, serif",
    fontSize: "clamp(36px, 6vw, 54px)",
    fontWeight: 600,
    margin: "12px 0",
    color: "#F4F0E6"
  },

  muted: {
    color: "#B8C4B9",
    lineHeight: 1.7
  },

  taraContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    width: "100%",
    margin: "20px auto 30px"
  },

  taraImage: {
    display: "block",
    width: "170px",
    height: "170px",
    objectFit: "contain",
    margin: "0 auto"
  },

  taraCaption: {
    color: "#E5BD80",
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 8
  },

  balanceCard: {
    background: "linear-gradient(120deg, #294631, #1C3022)",
    border: "1px solid #526B4D",
    borderRadius: 18,
    padding: 30,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25
  },

  balanceLabel: {
    color: "#E5BD80",
    fontSize: 13,
    letterSpacing: 2
  },

  points: {
    fontSize: 48,
    margin: "8px 0",
    color: "#FFFFFF"
  },

  balanceDescription: {
    color: "#D1DCCF",
    fontSize: 13
  },

  leafIcon: {
    fontSize: 65
  },

  scanSection: {
    background: "#1C3022",
    border: "1px solid #344B39",
    borderRadius: 18,
    padding: 25,
    marginBottom: 25
  },

  sectionHeading: {
    fontFamily: "Cormorant Garamond, serif",
    fontSize: 30,
    margin: "8px 0"
  },

  dailyLimitNotice: {
    background: "#294631",
    border: "1px solid #657A61",
    borderLeft: "4px solid #D9A85B",
    borderRadius: 10,
    padding: "14px 18px",
    marginTop: 18,
    color: "#F4F0E6",
    lineHeight: 1.6
  },

  cameraSelect: {
    padding: 12,
    marginTop: 15,
    marginBottom: 10,
    width: "100%",
    background: "#294631",
    color: "#FFFFFF",
    border: "1px solid #657A61",
    borderRadius: 8
  },

  reader: {
    width: "100%",
    maxWidth: 450,
    margin: "25px auto",
    overflow: "hidden",
    borderRadius: 12
  },

  primaryButton: {
    display: "inline-block",
    background: "#D9A85B",
    color: "#101D16",
    padding: "13px 25px",
    border: "none",
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 15,
    cursor: "pointer",
    textDecoration: "none"
  },

  secondaryButton: {
    background: "#344B39",
    color: "#F4F0E6",
    padding: "13px 25px",
    border: "1px solid #758A72",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 15
  },

  message: {
    marginTop: 20,
    padding: 15,
    borderRadius: 10,
    lineHeight: 1.6,
    color: "#FFFFFF"
  },

  smallNote: {
    fontSize: 12,
    color: "#9EAD9F",
    lineHeight: 1.6,
    marginTop: 15
  },

  historySection: {
    background: "#1C3022",
    border: "1px solid #344B39",
    borderRadius: 18,
    padding: 25,
    marginBottom: 25
  },

  historyHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10
  },

  refreshButton: {
    background: "transparent",
    color: "#E5BD80",
    border: "1px solid #657A61",
    borderRadius: 8,
    padding: "9px 14px",
    cursor: "pointer"
  },

  emptyState: {
    textAlign: "center",
    padding: "35px 10px"
  },

  historyList: {
    marginTop: 20
  },

  historyItem: {
    display: "flex",
    alignItems: "center",
    gap: 15,
    padding: "17px 0",
    borderBottom: "1px solid #344B39"
  },

  historyIcon: {
    width: 42,
    height: 42,
    background: "#294631",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 21
  },

  historyDate: {
    color: "#9EAD9F",
    fontSize: 12,
    margin: "5px 0"
  },

  actionLabel: {
    color: "#E5BD80",
    fontSize: 12
  },

  infoCard: {
    background: "#1C3022",
    border: "1px solid #344B39",
    borderRadius: 18,
    padding: 25
  },

  goldLink: {
    color: "#E5BD80"
  }
};
