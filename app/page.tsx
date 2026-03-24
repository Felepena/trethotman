"use client";

import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const [pollId, setPollId] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [winner, setWinner] = useState<string | null>(null);

  const container: React.CSSProperties = { padding: "16px", fontFamily: "system-ui, Arial" };
  const section: React.CSSProperties = { marginBottom: "16px" };
  const label: React.CSSProperties = { display: "block", fontWeight: 600, marginBottom: "4px" };
  const inputStyle: React.CSSProperties = {
    width: "256px",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    padding: "8px",
    marginBottom: "8px",
  };
  const button: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    background: "#2563eb",
    color: "#fff",
    padding: "8px 12px",
    borderRadius: "4px",
    border: "none",
    cursor: "pointer",
  };
  const buttonAlt: React.CSSProperties = { ...button, background: "#7c3aed", marginLeft: "8px" };
  const linkStyle: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };

  async function join() {
    const id = pollId.trim().replace(/^["']|["']$/g, "");
    const name = username.trim().replace(/^["']|["']$/g, "");
    if (!id || !name) return;
    await fetch(`https://v0-game-poll-api.vercel.app/api/polls/${id}/participants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: name }),
    });
  }

  async function pickWinner() {
    const id = pollId.trim();
    if (!id) return;
    const res = await fetch(`https://v0-game-poll-api.vercel.app/api/polls/${id}/winner`, { method: "POST" });
    const data: { winner: { username: string } } = await res.json();
    setWinner(data.winner.username);
  }

  return (
    <div style={container}>
      <div style={section}>
        <div style={{ marginBottom: "8px" }}>
          <label htmlFor="pollId" style={label}>Poll ID</label>
          <input id="pollId" value={pollId} onChange={(e) => setPollId(e.target.value)} style={inputStyle} />
        </div>
        <div style={{ marginBottom: "8px" }}>
          <label htmlFor="username" style={label}>Username</label>
          <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} style={inputStyle} />
        </div>
        <button onClick={join} style={button}>Sign up participant</button>
        <button onClick={pickWinner} style={buttonAlt}>Pick winner</button>
        {winner ? <div style={{ marginTop: "8px" }}>Winner: {winner}</div> : null}
      </div>

      <Link href="/components/ProductCreate" style={linkStyle}>Create Poll</Link>
    </div>
  );
}

