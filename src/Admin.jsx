import AdminDashboard from "./AdminDashboard";
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "./firebase";

function Admin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      setLoggedIn(true);
    } catch (err) {
      setError("Email or password is incorrect.");
    }
  };

if (loggedIn) {
  return <AdminDashboard />;
}
console.log("ADMIN LOGIN PAGE OPENED");

  return (
    <div style={styles.page}>
      <form onSubmit={login} style={styles.form}>
        <h1>ARABIAN NIGHTS</h1>
        <h2>Admin Login</h2>

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={styles.input}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={styles.input}
        />

        <button type="submit" style={styles.button}>
          LOGIN
        </button>

        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>
    </div>
  );
}

const styles = {
  page: {
    background: "#101010",
    color: "#d6aa63",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
  },
  form: {
    width: "100%",
    maxWidth: "380px",
    padding: "30px",
    border: "1px solid #c99b56",
    borderRadius: "12px",
    textAlign: "center",
  },
  input: {
    width: "100%",
    padding: "13px",
    marginTop: "15px",
    background: "#222",
    color: "white",
    border: "1px solid #c99b56",
    borderRadius: "6px",
  },
  button: {
    width: "100%",
    padding: "13px",
    marginTop: "20px",
    background: "#c99b56",
    color: "#101010",
    border: "none",
    borderRadius: "6px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};

export default Admin;