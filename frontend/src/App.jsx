import { useEffect, useState, useRef } from "react";
import axios from "axios";
import * as THREE from "three";

function App() {
  const [neos, setNeos] = useState([]);
  const [allNeos, setAllNeos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const canvasRef = useRef();

  useEffect(() => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0a0f1a, 1);
    canvasRef.current.appendChild(renderer.domElement);

    const particles = new THREE.BufferGeometry();
    const particleCount = 1500;
    const positions = [];
    for (let i = 0; i < particleCount; i++) {
      positions.push((Math.random() - 0.5) * 400);
      positions.push((Math.random() - 0.5) * 400);
      positions.push((Math.random() - 0.5) * 400);
    }
    particles.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );

    const points = new THREE.Points(
      particles,
      new THREE.PointsMaterial({ color: 0x00ffff, size: 0.5 }),
    );
    scene.add(points);

    camera.position.z = 100;

    const animate = () => {
      requestAnimationFrame(animate);
      points.rotation.y += 0.001;
      points.rotation.x += 0.0005;
      renderer.render(scene, camera);
    };
    animate();

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }, []);

  const loadNEOs = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/neos");

      const normalized = res.data.neos.map((neo) => {
        const hazard = Boolean(neo.is_potentially_hazardous_asteroid);

        let speed = "N/A";
        if (
          Array.isArray(neo.close_approach_data) &&
          neo.close_approach_data.length > 0
        ) {
          const velocity = neo.close_approach_data[0]?.relative_velocity;
          if (velocity?.kilometers_per_hour) {
            speed = Math.round(
              Number(velocity.kilometers_per_hour.replace(/,/g, "")),
            );
          }
        }

        let riskLevel = "LOW";
        if (hazard && speed !== "N/A" && speed > 50000) riskLevel = "HIGH";
        else if (hazard) riskLevel = "MEDIUM";

        return {
          name: neo.name || "Unknown",
          hazard,
          speed,
          riskLevel,
        };
      });

      setAllNeos(normalized);
      setNeos(normalized);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleLogin = (user) => {
    setUser(user);
    loadNEOs();
  };

  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <div
        ref={canvasRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 0,
        }}
      ></div>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: user ? "flex-start" : "center",
          paddingTop: user ? "40px" : "0",
          fontFamily: "Courier, monospace",
          color: "#0ff",
          width: "100%",
        }}
      >
        {!user ? (
          <LoginForm onLogin={handleLogin} />
        ) : (
          <Dashboard
            neos={neos}
            allNeos={allNeos}
            loading={loading}
            user={user}
            setNeos={setNeos}
          />
        )}
      </div>
    </div>
  );
}

function LoginForm({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSignup, setIsSignup] = useState(false);

  const getUsers = () => JSON.parse(localStorage.getItem("users") || "[]");
  const saveUser = (user) => {
    const users = getUsers();
    users.push(user);
    localStorage.setItem("users", JSON.stringify(users));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const users = getUsers();

    if (isSignup) {
      if (users.find((u) => u.username === username)) {
        setError("Username already exists!");
        return;
      }
      saveUser({ username, password });
      setError("Account created! Please login.");
      setIsSignup(false);
      setUsername("");
      setPassword("");
    } else {
      const found = users.find(
        (u) => u.username === username && u.password === password,
      );
      if (found) {
        onLogin(found);
      } else {
        setError("Invalid credentials. Try again or sign up.");
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: "#111827cc",
        padding: "30px",
        borderRadius: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        width: "300px",
        boxShadow: "0 0 15px #0ff",
      }}
    >
      <h2 style={{ textAlign: "center", color: "#0ff" }}>
        {isSignup ? "Sign Up" : "User Login"}
      </h2>

      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        style={inputStyle}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={inputStyle}
      />
      {error && (
        <p style={{ color: "#ff4444", textAlign: "center", fontSize: "14px" }}>
          {error}
        </p>
      )}

      <button type="submit" style={buttonStyle}>
        {isSignup ? "Sign Up" : "Login"}
      </button>

      <p style={{ textAlign: "center", color: "#0ff", fontSize: "14px" }}>
        {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
        <span
          onClick={() => {
            setIsSignup(!isSignup);
            setError("");
          }}
          style={{
            textDecoration: "underline",
            cursor: "pointer",
            color: "#0ff",
          }}
        >
          {isSignup ? "Login" : "Sign Up"}
        </span>
      </p>
    </form>
  );
}

function Dashboard({ neos, allNeos, loading, user, setNeos }) {
  const total = allNeos.length;
  const hazardous = allNeos.filter((n) => n.hazard).length;
  const highRisk = allNeos.filter((n) => n.riskLevel === "HIGH").length;

  return (
    <div
      style={{
        width: "90%",
        maxWidth: "1000px",
        marginBottom: "60px",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
        🌍 NEO Risk Dashboard
      </h1>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <SummaryCard title="Total NEOs" value={total} color="#0ff" />
        <SummaryCard title="Hazardous" value={hazardous} color="#f0f" />
        <SummaryCard title="High Risk" value={highRisk} color="#ff0" />
      </div>

      <div style={{ textAlign: "center", marginBottom: "10px" }}>
        <FilterButton onClick={() => setNeos(allNeos)}>All</FilterButton>
        <FilterButton onClick={() => setNeos(allNeos.filter((n) => n.hazard))}>
          Hazardous
        </FilterButton>
        <FilterButton
          onClick={() => setNeos(allNeos.filter((n) => n.riskLevel === "HIGH"))}
        >
          High Risk
        </FilterButton>
      </div>

      <div
        style={{
          maxHeight: "400px",
          overflowY: "auto",
          paddingRight: "5px",
        }}
      >
        {loading && <p style={{ textAlign: "center" }}>Loading...</p>}
        {neos.map((neo, index) => (
          <div
            key={index}
            style={{
              background: "#111827",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "8px",
              borderLeft:
                neo.riskLevel === "HIGH"
                  ? "6px solid #ff0"
                  : neo.hazard
                    ? "6px solid #f0f"
                    : "6px solid #0ff",
              boxShadow: "0 0 8px rgba(0,255,255,0.5)",
            }}
          >
            <h3 style={{ margin: "0 0 5px 0", color: "#0ff" }}>{neo.name}</h3>
            <p style={{ margin: 0 }}>Hazardous: {neo.hazard ? "Yes" : "No"}</p>
            <p style={{ margin: 0 }}>Risk Level: {neo.riskLevel}</p>
            <p style={{ margin: 0 }}>Speed: {neo.speed} km/h</p>
          </div>
        ))}
      </div>

      <ChatBox user={user} />
    </div>
  );
}

function ChatBox({ user }) {
  const [messages, setMessages] = useState(
    JSON.parse(localStorage.getItem("chatMessages") || "[]"),
  );
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;
    const newMsg = {
      user: user.username,
      text: input,
      time: new Date().toLocaleTimeString(),
    };

    const reply = {
      user: "AI",
      text: `You said: "${input}"`,
      time: new Date().toLocaleTimeString(),
    };

    const updated = [...messages, newMsg, reply];
    setMessages(updated);
    localStorage.setItem("chatMessages", JSON.stringify(updated));
    setInput("");
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        width: "300px",
        maxHeight: "400px",
        background: "#111827cc",
        borderRadius: "10px",
        padding: "10px",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 0 15px #0ff",
        zIndex: 2,
      }}
    >
      <h3 style={{ color: "#0ff", marginBottom: "10px" }}>Chat</h3>
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          marginBottom: "10px",
          padding: "5px",
        }}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              marginBottom: "6px",
              color: msg.user === user.username ? "#0ff" : "#f0f",
              fontSize: "14px",
            }}
          >
            <strong>{msg.user}</strong>: {msg.text}{" "}
            <span style={{ fontSize: "10px", color: "#888" }}>{msg.time}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ display: "flex", gap: "5px" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: "8px",
            borderRadius: "6px",
            border: "none",
            background: "#1e293b",
            color: "#0ff",
            fontFamily: "Courier, monospace",
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
        />
        <button
          onClick={sendMessage}
          style={{
            padding: "8px 12px",
            borderRadius: "6px",
            border: "none",
            background: "#0ff",
            color: "#0a0f1a",
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
const inputStyle = {
  padding: "12px",
  borderRadius: "6px",
  border: "none",
  background: "#1e293b",
  color: "#0ff",
  fontFamily: "Courier, monospace",
  fontSize: "16px",
  boxShadow: "0 0 8px #0ff inset",
};

const buttonStyle = {
  padding: "12px",
  borderRadius: "6px",
  border: "none",
  background: "#0ff",
  color: "#0a0f1a",
  fontWeight: "bold",
  cursor: "pointer",
  boxShadow: "0 0 8px #0ff",
};

const SummaryCard = ({ title, value, color }) => (
  <div
    style={{
      flex: 1,
      background: "#111827",
      padding: "20px",
      borderRadius: "10px",
      textAlign: "center",
      borderTop: `4px solid ${color}`,
      boxShadow: `0 0 15px ${color}`,
      transition: "transform 0.2s",
    }}
  >
    <h2 style={{ margin: 0, fontSize: "28px", color }}>{value}</h2>
    <p style={{ margin: 0 }}>{title}</p>
  </div>
);

const FilterButton = ({ children, onClick }) => (
  <button
    onClick={onClick}
    style={{
      margin: "0 8px",
      padding: "10px 18px",
      borderRadius: "6px",
      border: "none",
      background: "#0ff",
      color: "#0a0f1a",
      cursor: "pointer",
      fontWeight: "bold",
      boxShadow: "0 0 8px #0ff",
    }}
  >
    {children}
  </button>
);

export default App;
