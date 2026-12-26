import AdminLogin from "./Admin";
import {
  addDoc,
  collection,
  runTransaction,
  doc,
  query,
  where,
  getDocs
} from "firebase/firestore";
import { db } from "./firebase";
import { useState } from 'react';
import './App.css';
function App() {
  const [selectedTable, setSelectedTable] = useState(null);
const [bookingMessage, setBookingMessage] = useState("");
const tables = [
  { id: "T01", seats: 2, status: "available" },
  { id: "T02", seats: 4, status: "booked" },
  { id: "T03", seats: 4, status: "available" },
  { id: "T04", seats: 6, status: "available" },
  { id: "T05", seats: 8, status: "booked" },
  { id: "T06", seats: 2, status: "available" },
  { id: "T07", seats: 4, status: "available" },
  { id: "T08", seats: 4, status: "available" },
  { id: "T09", seats: 6, status: "booked" },
  { id: "T10", seats: 8, status: "available" },
  { id: "T11", seats: 4, status: "available" },
  { id: "T12", seats: 10, status: "available" }
];
if (window.location.pathname.startsWith("/admin")) {
  return <AdminLogin />;
}
  return (
    <div className="website">

      <nav className="navbar">
        <h2>ARABIAN NIGHTS</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#menu">Menu</a>
          <a href="#tables">Tables</a>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <p>WELCOME TO ARABIAN NIGHTS</p>

          <h1>Experience the<br />
            <span>Royal Taste</span>
          </h1>

          <p>
            Discover the authentic taste of Arabian Mandi
            and unforgettable dining experiences.
          </p>

          <a href="#menu" className="gold-button">
            Explore Our Menu
          </a>
        </div>
      </section>

      <section className="about" id="about">
        <h2>About Arabian Nights</h2>
        <p>
          Experience authentic Arabian flavours,
          delicious Mandi and royal hospitality.
        </p>
      </section>
<section className="menu" id="menu">
  <h2>Our Special Menu</h2>
  <p>Discover our delicious Arabian dishes.</p>

  <div className="menu-container">

    <div className="food-card">
      <img
        src="https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600"
        alt="Chicken Mandi"
      />
      <h3>Chicken Mandi</h3>
      <p>Authentic Arabian Chicken Mandi.</p>
      <h4>₹170</h4>
    </div>

    <div className="food-card">
      <img
        src="https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600"
        alt="Special Grill"
      />
      <h3>Special Grill</h3>
      <p>Delicious grilled chicken special.</p>
      <h4>₹280</h4>
    </div>

    <div className="food-card">
      <img
        src="https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600"
        alt="Mandi Platter"
      />
      <h3>Mandi Platter</h3>
      <p>Royal Arabian family platter.</p>
      <h4>₹450</h4>
    </div>

  </div>
</section>
<section className="tables" id="tables">

  <h2>Reserve Your Table</h2>

  <p>Choose your table for a royal dining experience.</p>

  <div className="table-legend">
    <span>🟢 Available</span>
    <span>🔴 Booked</span>
    <span>🟡 Selected</span>
  </div>

  <div className="floor-plan">

    {tables.map((table) => (
      <button
        key={table.id}
        className={`table-card ${table.status} ${
          selectedTable === table.id ? "selected" : ""
        }`}
        disabled={table.status === "booked"}
        onClick={() => setSelectedTable(table.id)}
      >
        <strong>{table.id}</strong>
        <span>{table.seats} Seats</span>
        <small>
          {selectedTable === table.id
            ? "Selected"
            : table.status === "booked"
            ? "Booked"
            : "Available"}
        </small>
      </button>
    ))}

  </div>

  <p className="selected-info">
    {selectedTable
      ? `Your selected table: ${selectedTable}`
      : "Please select an available table."}
  </p>
<div className="booking-form">

  <h2>Complete Your Booking</h2>
  <p>Enter your details to reserve your table.</p>
<div className="booking-policy">
  <h3>Reservation Policy</h3>
  <p>
    Please arrive within 15 minutes of your booking time.
    Your table will be held for 15 minutes.
    If you are late, please contact our restaurant.
  </p>
</div>
  <form
  onSubmit={async (event) => {
  event.preventDefault();

  if (!selectedTable) {
    setBookingMessage("Please select an available table.");
    return;
  }

  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());

  try {
const lockId = `${data.date}_${data.time}_${selectedTable}`
  .replace(/[^a-zA-Z0-9_-]/g, "-");

const lockRef = doc(db, "tableLocks", lockId);
const bookingRef = doc(collection(db, "bookings"));

await runTransaction(db, async (transaction) => {
  const lockSnap = await transaction.get(lockRef);

  if (lockSnap.exists()) {
    throw new Error("This table is already booked for this time.");
  }

  transaction.set(lockRef, {
    date: data.date,
    time: data.time,
    table: selectedTable,
    bookingId: bookingRef.id
  });

  transaction.set(bookingRef, {
    ...data,
    table: selectedTable,
    status: "pending",
    createdAt: new Date().toISOString()
  });
});

    setBookingMessage(
      `Thank you ${data.customerName}! Your booking request is received.`
    );

    form.reset();
    setSelectedTable(null);

  } catch (error) {
    console.error("Booking error:", error);
    setBookingMessage("Booking failed. Please try again.");
  }
}}
  >

    <div className="form-grid">

      <div className="form-group">
        <label>Customer Name</label>
        <input
          name="customerName"
          type="text"
          placeholder="Enter your name"
          required
        />
      </div>

      <div className="form-group">
        <label>Phone Number</label>
        <input
          name="phone"
          type="tel"
          placeholder="Enter phone number"
          required
        />
      </div>

      <div className="form-group">
        <label>Booking Date</label>
        <input name="date" type="date" required />
      </div>

      <div className="form-group">
        <label>Booking Time</label>
        <input name="time" type="time" required />
      </div>

      <div className="form-group">
        <label>Number of Adults</label>
        <input
          name="adults"
          type="number"
          min="1"
          defaultValue="2"
          required
        />
      </div>

      <div className="form-group">
        <label>Number of Children</label>
        <input
          name="children"
          type="number"
          min="0"
          defaultValue="0"
          required
        />
      </div>

    </div>

    <div className="form-group">
      <label>Children's Ages</label>
      <input
        name="childrenAges"
        type="text"
        placeholder="Example: 5, 8, 10"
      />
    </div>

    <div className="form-group">
      <label>Special Requests</label>
      <textarea
        name="requests"
        rows="4"
        placeholder="Any special requirements?"
      />
    </div>

    <p className="selected-info">
      Selected Table: {selectedTable || "Not selected"}
    </p>

    <button className="submit-booking" type="submit">
      Confirm Booking
    </button>

    {bookingMessage && (
      <p className="booking-message">{bookingMessage}</p>
    )}

  </form>
</div>
</section>
      <footer>
        <h2>ARABIAN NIGHTS</h2>
        <p>Experience the Royal Taste</p>
      </footer>

    </div>
  );
}

export default App;