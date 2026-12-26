import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import {
  collection,
  onSnapshot,
  updateDoc,
  doc
} from "firebase/firestore";
import { db, auth } from "./firebase";

function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Update current time every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  // Update booking status
  const updateBookingStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, "bookings", id), { status });

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === id
            ? { ...booking, status }
            : booking
        )
      );
    } catch (err) {
      console.error(err);
      setError("Booking update failed.");
    }
  };

  // Live Firebase bookings
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "bookings"),
      (snapshot) => {
        setBookings(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data()
          }))
        );

        setLoading(false);
        setError("");
      },
      (err) => {
        console.error(err);
        setError(
          "Bookings load cheyyan kazhinjilla. Firebase Rules check cheyyuka."
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const total = bookings.length;

  const confirmed = bookings.filter(
    (b) => b.status === "confirmed"
  ).length;

  const pending = bookings.filter(
    (b) => b.status === "pending"
  ).length;

  const cancelled = bookings.filter(
    (b) => b.status === "cancelled"
  ).length;

  const arrived = bookings.filter(
    (b) => b.status === "arrived"
  ).length;

  const noShow = bookings.filter(
    (b) => b.status === "no-show"
  ).length;

  return (
    <div style={styles.page}>

      <header style={styles.header}>
        <div>
          <p style={styles.eyebrow}>
            LUXURY RESTAURANT MANAGEMENT
          </p>

          <h1 style={styles.brand}>
            ARABIAN NIGHTS
          </h1>

          <p style={styles.subtitle}>
            ADMIN CONTROL CENTER
          </p>
        </div>

        <button
          style={styles.logout}
          onClick={async () => {
            try {
              await signOut(auth);
              window.location.reload();
            } catch (err) {
              setError("Logout failed.");
            }
          }}
        >
          LOGOUT
        </button>
      </header>

      <section style={styles.welcome}>
        <p style={styles.eyebrow}>WELCOME BACK</p>
        <h2>Dashboard Overview</h2>
        <p>
          Manage your restaurant reservations with elegance.
        </p>
      </section>

      <section style={styles.stats}>
        {[
          { title: "TOTAL BOOKINGS", value: total, icon: "✦" },
          { title: "CONFIRMED", value: confirmed, icon: "✓" },
          { title: "PENDING", value: pending, icon: "◷" },
          { title: "CANCELLED", value: cancelled, icon: "×" },
          { title: "ARRIVED", value: arrived, icon: "♙" },
          { title: "NO SHOW", value: noShow, icon: "!" }
        ].map((item) => (
          <div style={styles.statCard} key={item.title}>
            <span style={styles.statIcon}>
              {item.icon}
            </span>

            <p style={styles.statTitle}>
              {item.title}
            </p>

            <h2 style={styles.statNumber}>
              {item.value}
            </h2>
          </div>
        ))}
      </section>

      <section style={styles.bookingSection}>

        <div style={styles.sectionHeader}>
          <div>
            <p style={styles.eyebrow}>
              RESERVATION MANAGEMENT
            </p>
            <h2>Booking Details</h2>
          </div>

          <span style={styles.count}>
            {total} BOOKINGS
          </span>
        </div>

        {loading && (
          <p style={styles.message}>
            Loading reservations...
          </p>
        )}

        {error && (
          <p style={styles.error}>
            {error}
          </p>
        )}

        {!loading && bookings.length === 0 && (
          <p style={styles.message}>
            No bookings available yet.
          </p>
        )}

        <div style={styles.bookingGrid}>

          {bookings.map((booking) => {
            const bookingTime = new Date(
              `${booking.date}T${booking.time}`
            ).getTime();

            const graceEndsAt =
              bookingTime + 15 * 60 * 1000;

            const isLate =
              Number.isFinite(bookingTime) &&
              currentTime > graceEndsAt &&
              ["pending", "confirmed"].includes(
                booking.status
              );

            return (
              <article
                key={booking.id}
                style={styles.bookingCard}
              >

                <div style={styles.bookingTop}>
                  <span style={styles.bookingLabel}>
                    RESERVATION
                  </span>

                  <span
                    style={{
                      ...styles.status,
                      ...(booking.status === "confirmed"
                        ? styles.confirmed
                        : booking.status === "cancelled"
                        ? styles.cancelled
                        : booking.status === "arrived"
                        ? styles.arrived
                        : booking.status === "no-show"
                        ? styles.noShow
                        : styles.pending)
                    }}
                  >
                    {booking.status || "pending"}
                  </span>
                </div>

                <h3 style={styles.customer}>
                  {booking.customerName}
                </h3>

                <div style={styles.details}>
                  <p>♙ Customer Phone: {booking.phone}</p>
                  <p>▣ Table Number: {booking.table}</p>
                  <p>◷ Booking Date: {booking.date}</p>
                  <p>◴ Booking Time: {booking.time}</p>
                  <p>♧ Adults: {booking.adults || 0}</p>
                  <p>♧ Children: {booking.children || 0}</p>
                </div>

                {booking.requests && (
                  <p style={styles.request}>
                    Special Request: {booking.requests}
                  </p>
                )}

                {isLate && (
                  <div style={styles.lateAlert}>
                    ⚠ LATE / NO SHOW ALERT

                    <p>
                      15-minute grace period has ended.
                      Customer arrival not confirmed.
                    </p>

                    <small>
                      Admin decision required.
                    </small>
                  </div>
                )}

                {booking.status === "arrived" && (
                  <div style={styles.arrivedAlert}>
                    ✓ CUSTOMER ARRIVED
                  </div>
                )}

                {booking.status === "no-show" && (
                  <div style={styles.noShowAlert}>
                    CUSTOMER MARKED AS NO SHOW
                  </div>
                )}

                {["pending", "confirmed"].includes(
                  booking.status
                ) && (
                  <div style={styles.actions}>

                    {booking.status === "pending" && (
                      <button
                        style={styles.confirmButton}
                        onClick={() =>
                          updateBookingStatus(
                            booking.id,
                            "confirmed"
                          )
                        }
                      >
                        ✓ CONFIRM
                      </button>
                    )}

                    <button
                      style={styles.arrivedButton}
                      onClick={() =>
                        updateBookingStatus(
                          booking.id,
                          "arrived"
                        )
                      }
                    >
                      ✓ ARRIVED
                    </button>

                    {isLate && (
                      <button
                        style={styles.noShowButton}
                        onClick={() => {
                          const answer = window.confirm(
                            "Mark this customer as NO SHOW?"
                          );

                          if (answer) {
                            updateBookingStatus(
                              booking.id,
                              "no-show"
                            );
                          }
                        }}
                      >
                        NO SHOW
                      </button>
                    )}

                    <button
                      style={styles.cancelButton}
                      onClick={() =>
                        updateBookingStatus(
                          booking.id,
                          "cancelled"
                        )
                      }
                    >
                      ✕ CANCEL
                    </button>

                  </div>
                )}

              </article>
            );
          })}

        </div>
      </section>

      <footer style={styles.footer}>
        <h3>ARABIAN NIGHTS</h3>
        <p>EXPERIENCE THE ROYAL TASTE</p>
        <small>
          Premium Restaurant Administration
        </small>
      </footer>

    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#100E0B",
    color: "#F4E7CE",
    padding: "30px",
    fontFamily: "Georgia, serif",
    boxSizing: "border-box"
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    borderBottom: "1px solid #70552D",
    paddingBottom: "25px"
  },

  eyebrow: {
    color: "#B99658",
    letterSpacing: "3px",
    fontSize: "11px"
  },

  brand: {
    color: "#D9B36A",
    letterSpacing: "3px",
    fontSize: "30px",
    margin: "8px 0"
  },

  subtitle: {
    color: "#A99A80",
    fontSize: "11px",
    letterSpacing: "3px"
  },

  logout: {
    background: "#C6A15D",
    color: "#100E0B",
    border: "none",
    borderRadius: "6px",
    padding: "13px 25px",
    fontWeight: "bold",
    cursor: "pointer"
  },

  welcome: {
    margin: "35px 0"
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "18px"
  },

  statCard: {
    background: "linear-gradient(145deg, #292116, #17130F)",
    border: "1px solid #80643A",
    borderRadius: "12px",
    padding: "23px"
  },

  statIcon: {
    color: "#D9B36A",
    fontSize: "24px"
  },

  statTitle: {
    color: "#BDA77F",
    fontSize: "11px",
    letterSpacing: "2px"
  },

  statNumber: {
    color: "#F0D49B",
    fontSize: "35px",
    margin: "10px 0"
  },

  bookingSection: {
    marginTop: "50px"
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "25px"
  },

  count: {
    color: "#D9B36A",
    border: "1px solid #80643A",
    padding: "10px",
    borderRadius: "5px",
    fontSize: "11px"
  },

  bookingGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "20px"
  },

  bookingCard: {
    background: "#1C1914",
    border: "1px solid #72572F",
    borderRadius: "12px",
    padding: "22px"
  },

  bookingTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px"
  },

  bookingLabel: {
    color: "#B99A63",
    fontSize: "10px",
    letterSpacing: "2px"
  },

  status: {
    fontSize: "11px",
    padding: "6px 10px",
    borderRadius: "20px",
    textTransform: "uppercase"
  },

  confirmed: {
    background: "#183C2A",
    color: "#8DE0A6"
  },

  pending: {
    background: "#473719",
    color: "#F3CD78"
  },

  cancelled: {
    background: "#482020",
    color: "#F09B9B"
  },

  arrived: {
    background: "#174D45",
    color: "#8DE0D0"
  },

  noShow: {
    background: "#5A2020",
    color: "#FFAAAA"
  },

  customer: {
    color: "#E6C68B",
    fontSize: "22px",
    marginTop: "20px"
  },

  details: {
    color: "#D1C4AC",
    fontSize: "13px",
    lineHeight: "1.8"
  },

  request: {
    color: "#D9B36A",
    fontSize: "12px",
    borderTop: "1px solid #554329",
    paddingTop: "12px"
  },

  lateAlert: {
    background: "#49251B",
    border: "1px solid #D66A42",
    color: "#FFB18E",
    borderRadius: "8px",
    padding: "14px",
    marginTop: "15px",
    fontSize: "13px",
    fontWeight: "bold"
  },

  arrivedAlert: {
    background: "#174D45",
    color: "#8DE0D0",
    padding: "12px",
    borderRadius: "8px",
    marginTop: "15px"
  },

  noShowAlert: {
    background: "#5A2020",
    color: "#FFAAAA",
    padding: "12px",
    borderRadius: "8px",
    marginTop: "15px"
  },

  actions: {
    display: "flex",
    gap: "10px",
    marginTop: "20px",
    flexWrap: "wrap"
  },

  confirmButton: {
    flex: 1,
    background: "#315B3C",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "6px",
    cursor: "pointer"
  },

  arrivedButton: {
    flex: 1,
    background: "#17665B",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "6px",
    cursor: "pointer"
  },

  noShowButton: {
    flex: 1,
    background: "#A83232",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "6px",
    cursor: "pointer"
  },

  cancelButton: {
    flex: 1,
    background: "#742E2E",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "6px",
    cursor: "pointer"
  },

  message: {
    color: "#D9B36A",
    padding: "20px"
  },

  error: {
    color: "#FF9999"
  },

  footer: {
    borderTop: "1px solid #70552D",
    textAlign: "center",
    marginTop: "60px",
    padding: "30px",
    color: "#B99A63",
    letterSpacing: "2px"
  }
};

export default AdminDashboard;