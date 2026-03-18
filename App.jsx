import { useState, useEffect } from "react";

// Calls our secure backend proxy (api/claude.js) instead of Anthropic directly
// This keeps your API key hidden from the browser
const streamClaude = async (system, user, onChunk) => {
  const res = await fetch("/api/claude", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ system, user }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "API request failed");
  }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let full = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of dec.decode(value).split("\n").filter(l => l.startsWith("data: "))) {
      try {
        const chunk = JSON.parse(line.slice(6))?.delta?.text || "";
        if (chunk) { full += chunk; onChunk(full); }
      } catch {}
    }
  }
  return full;
};

const NICHES = ["Wall Art", "T-Shirts", "Mugs", "Phone Cases", "Tote Bags", "Stickers", "Hoodies", "Journals"];
const TABS = ["RESEARCH", "LISTINGS", "ORDERS", "COACH"];
const COLORS = ["#FF3B00", "#0057FF", "#00C853", "#FF6D00"];

const mockOrders = [
  { id: "#1042", item: "Motivational Wall Art", status: "Fulfilled", profit: "+$8.20", date: "Today" },
  { id: "#1041", item: "Custom Name Mug", status: "Processing", profit: "+$5.50", date: "Yesterday" },
  { id: "#1040", item: "Aesthetic Tote Bag", status: "Fulfilled", profit: "+$9.10", date: "Mar 16" },
];

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #F5F0E8; }
  .pod-app { min-height: 100vh; background: #F5F0E8; font-family: 'DM Mono', monospace; }
  .header { background: #111; color: #F5F0E8; border-bottom: 4px solid #111; padding: 0; }
  .header-inner { max-width: 780px; margin: 0 auto; padding: 24px 24px 0; }
  .logo { font-family: 'Bebas Neue', sans-serif; font-size: 52px; letter-spacing: 2px; line-height: 1; }
  .logo span { color: #FF3B00; }
  .subtitle { font-size: 11px; letter-spacing: 0.2em; color: #888; margin-top: 4px; }
  .tabs { display: flex; margin-top: 20px; }
  .tab { padding: 14px 24px; font-family: 'Bebas Neue', sans-serif; font-size: 20px;
    letter-spacing: 1px; cursor: pointer; border: none; background: transparent;
    color: #555; border-top: 4px solid transparent; transition: all 0.15s; }
  .tab:hover { color: #F5F0E8; }
  .tab.active { background: #F5F0E8; color: #111; border-top: 4px solid #FF3B00; }
  .content { max-width: 780px; margin: 0 auto; padding: 36px 24px; }
  .section-title { font-family: 'Bebas Neue', sans-serif; font-size: 36px; letter-spacing: 1px;
    color: #111; margin-bottom: 6px; }
  .section-sub { font-size: 12px; color: #888; margin-bottom: 28px; letter-spacing: 0.05em; }
  .niche-grid { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
  .niche-btn { font-family: 'DM Mono', monospace; font-size: 13px; padding: 8px 16px;
    border: 2px solid #111; background: #F5F0E8; cursor: pointer; transition: all 0.1s; font-weight: 500; }
  .niche-btn:hover { background: #111; color: #F5F0E8; }
  .niche-btn.active { background: #FF3B00; color: #fff; border-color: #FF3B00; }
  .big-btn { font-family: 'Bebas Neue', sans-serif; font-size: 22px; letter-spacing: 2px;
    padding: 16px 36px; border: 3px solid #111; background: #111; color: #F5F0E8;
    cursor: pointer; transition: all 0.1s; display: inline-block; }
  .big-btn:hover:not(:disabled) { background: #FF3B00; border-color: #FF3B00; }
  .big-btn:disabled { background: #ccc; border-color: #ccc; color: #999; cursor: not-allowed; }
  .stream-box { border: 3px solid #111; padding: 24px; margin-top: 24px; background: #fff;
    font-size: 13px; line-height: 1.9; white-space: pre-wrap; color: #111; min-height: 80px; }
  .error-box { border: 3px solid #FF3B00; padding: 20px; margin-top: 24px; background: #fff2f0;
    font-size: 13px; color: #FF3B00; }
  .cursor { display: inline-block; width: 10px; height: 16px; background: #FF3B00;
    margin-left: 3px; vertical-align: text-bottom; animation: blink 0.8s step-end infinite; }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
  .card { border: 3px solid #111; padding: 20px; background: #fff; }
  .card-label { font-size: 10px; letter-spacing: 0.2em; color: #888; text-transform: uppercase; margin-bottom: 10px; }
  .card-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
  .tag-wrap { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag { font-size: 11px; padding: 4px 10px; background: #F5F0E8; border: 1.5px solid #111; }
  .input-row { display: flex; gap: 0; margin-bottom: 24px; }
  .text-input { flex: 1; border: 3px solid #111; border-right: none; padding: 14px 16px;
    font-family: 'DM Mono', monospace; font-size: 13px; background: #fff; outline: none; color: #111; }
  .text-input::placeholder { color: #aaa; }
  .go-btn { font-family: 'Bebas Neue', sans-serif; font-size: 20px; letter-spacing: 1px;
    padding: 0 28px; border: 3px solid #111; background: #0057FF; color: #fff;
    cursor: pointer; white-space: nowrap; }
  .go-btn:hover:not(:disabled) { background: #FF3B00; border-color: #FF3B00; }
  .go-btn:disabled { background: #ccc; border-color: #ccc; cursor: not-allowed; }
  .order-table { border: 3px solid #111; background: #fff; margin-bottom: 20px; }
  .order-head { display: grid; grid-template-columns: 80px 1fr 110px 90px 90px;
    padding: 10px 16px; background: #111; color: #F5F0E8; font-size: 10px;
    letter-spacing: 0.15em; text-transform: uppercase; }
  .order-row { display: grid; grid-template-columns: 80px 1fr 110px 90px 90px;
    padding: 14px 16px; border-bottom: 2px solid #eee; align-items: center; font-size: 13px; }
  .order-row:last-child { border-bottom: none; }
  .badge { font-size: 11px; padding: 3px 8px; font-weight: 500; }
  .badge-green { background: #00C853; color: #fff; }
  .badge-orange { background: #FF6D00; color: #fff; }
  .profit-total { border: 3px solid #111; padding: 20px 24px; background: #00C853;
    display: flex; justify-content: space-between; align-items: center; }
  .profit-num { font-family: 'Bebas Neue', sans-serif; font-size: 48px; letter-spacing: 2px; }
  .textarea { width: 100%; border: 3px solid #111; padding: 14px 16px; min-height: 100px;
    font-family: 'DM Mono', monospace; font-size: 13px; background: #fff; outline: none;
    color: #111; resize: vertical; margin-bottom: 20px; }
  .num-input { border: 3px solid #111; padding: 10px 14px; font-family: 'DM Mono', monospace;
    font-size: 20px; background: #fff; outline: none; color: #00C853; width: 160px; margin-bottom: 20px; display: block; }
  .checklist { margin-top: 36px; }
  .check-title { font-family: 'Bebas Neue', sans-serif; font-size: 24px; letter-spacing: 1px; margin-bottom: 12px; }
  .check-item { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 2px solid #ddd; font-size: 13px; }
  .fade-in { animation: fadeUp 0.25s ease forwards; }
  @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  .accent-bar { height: 6px; background: linear-gradient(90deg,#FF3B00,#0057FF,#00C853,#FF6D00); }
`;

export default function App() {
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [niche, setNiche] = useState("Wall Art");
  const [research, setResearch] = useState("");
  const [topic, setTopic] = useState("");
  const [listing, setListing] = useState(null);
  const [listStream, setListStream] = useState("");
  const [profit, setProfit] = useState(22.80);
  const [note, setNote] = useState("");
  const [coaching, setCoaching] = useState("");
  const [tabKey, setTabKey] = useState(0);

  const switchTab = (i) => { setTab(i); setTabKey(k => k + 1); setError(""); };

  const run = async (fn) => {
    setLoading(true);
    setError("");
    try { await fn(); }
    catch (e) { setError(e.message || "Something went wrong. Check your API key."); }
    finally { setLoading(false); }
  };

  const doResearch = () => run(async () => {
    setResearch("");
    await streamClaude(
      "You are an expert Etsy Print on Demand advisor. Use emojis for sections. Be sharp and practical.",
      `Analyze "${niche}" for Etsy POD in 2025:\n1. 🔥 Top 3 trending products\n2. 💰 Profit margins\n3. 🎯 Best SEO keywords\n4. ⚠️ One thing to avoid\nBeginner, $0 budget.`,
      t => setResearch(t)
    );
  });

  const doListing = () => {
    if (!topic.trim()) return;
    run(async () => {
      setListing(null); setListStream("");
      const full = await streamClaude(
        "You are an expert Etsy copywriter. Return ONLY valid JSON, no markdown.",
        `Etsy listing for: "${topic}" (Print on Demand).\nJSON keys: title, price, tags (array of 13), description (3 paragraphs), tip`,
        t => setListStream(t)
      );
      setListStream("");
      try { setListing(JSON.parse(full.replace(/```json|```/g, "").trim())); }
      catch { setListing({ error: full }); }
    });
  };

  const doCoach = () => run(async () => {
    setCoaching("");
    await streamClaude(
      "You are an encouraging Etsy business coach. Be specific, warm, and practical.",
      `Shop note: "${note}". Profit: $${profit.toFixed(2)}. Give 3-4 sentences of next steps + motivation.`,
      t => setCoaching(t)
    );
  });

  return (
    <div className="pod-app">
      <style>{css}</style>
      <div className="accent-bar" />
      <div className="header">
        <div className="header-inner">
          <div className="logo">ETSY<span>POD</span></div>
          <div className="subtitle">PRINT ON DEMAND · AI BUSINESS ASSISTANT</div>
          <div className="tabs">
            {TABS.map((t, i) => (
              <button key={i} className={`tab ${tab === i ? "active" : ""}`}
                onClick={() => switchTab(i)}
                style={tab === i ? { borderTopColor: COLORS[i] } : {}}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="content">
        <div className="fade-in" key={tabKey}>

          {error && <div className="error-box">⚠️ {error}</div>}

          {tab === 0 && (
            <div>
              <div className="section-title">MARKET RESEARCH</div>
              <div className="section-sub">SELECT A NICHE → GET INSTANT AI ANALYSIS</div>
              <div className="niche-grid">
                {NICHES.map(n => (
                  <button key={n} className={`niche-btn ${niche === n ? "active" : ""}`} onClick={() => setNiche(n)}>{n}</button>
                ))}
              </div>
              <button className="big-btn" onClick={doResearch} disabled={loading}>
                {loading ? "ANALYZING..." : `RESEARCH ${niche.toUpperCase()} →`}
              </button>
              {research && (
                <div className="stream-box">
                  {research}
                  {loading && <span className="cursor" />}
                </div>
              )}
            </div>
          )}

          {tab === 1 && (
            <div>
              <div className="section-title">LISTING GENERATOR</div>
              <div className="section-sub">DESCRIBE YOUR PRODUCT → GET A FULL SEO LISTING</div>
              <div className="input-row">
                <input className="text-input" value={topic} onChange={e => setTopic(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && doListing()}
                  placeholder='e.g. "Retro sunset mountain tote bag"' />
                <button className="go-btn" onClick={doListing} disabled={loading || !topic.trim()}>
                  {loading ? "..." : "GO →"}
                </button>
              </div>
              {listStream && !listing && <div className="stream-box">{listStream}<span className="cursor" /></div>}
              {listing && !listing.error && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="card">
                    <div className="card-label">Title</div>
                    <div style={{ fontSize: 15, fontWeight: 500 }}>{listing.title}</div>
                  </div>
                  <div className="card-grid">
                    <div className="card" style={{ background: "#FF3B00", borderColor: "#FF3B00" }}>
                      <div className="card-label" style={{ color: "rgba(255,255,255,0.7)" }}>Price</div>
                      <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 40, color: "#fff" }}>{listing.price}</div>
                    </div>
                    <div className="card" style={{ background: "#0057FF", borderColor: "#0057FF" }}>
                      <div className="card-label" style={{ color: "rgba(255,255,255,0.7)" }}>Pro Tip 💡</div>
                      <div style={{ fontSize: 12, color: "#fff", lineHeight: 1.6 }}>{listing.tip}</div>
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-label">Tags ({listing.tags?.length})</div>
                    <div className="tag-wrap">
                      {listing.tags?.map((t, i) => <span key={i} className="tag">{t}</span>)}
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-label">Description</div>
                    <div style={{ fontSize: 13, lineHeight: 1.8, color: "#444", whiteSpace: "pre-wrap" }}>{listing.description}</div>
                  </div>
                </div>
              )}
              {listing?.error && <div className="error-box">{listing.error}</div>}
            </div>
          )}

          {tab === 2 && (
            <div>
              <div className="section-title">ORDER TRACKER</div>
              <div className="section-sub">DEMO DATA — CONNECT ETSY API FOR LIVE ORDERS</div>
              <div className="order-table">
                <div className="order-head">
                  {["Order", "Item", "Status", "Profit", "Date"].map(h => <span key={h}>{h}</span>)}
                </div>
                {mockOrders.map(o => (
                  <div key={o.id} className="order-row">
                    <span style={{ color: "#FF3B00", fontWeight: 500 }}>{o.id}</span>
                    <span>{o.item}</span>
                    <span className={`badge ${o.status === "Fulfilled" ? "badge-green" : "badge-orange"}`}>{o.status}</span>
                    <span style={{ color: "#00C853", fontWeight: 500 }}>{o.profit}</span>
                    <span style={{ color: "#999" }}>{o.date}</span>
                  </div>
                ))}
              </div>
              <div className="profit-total">
                <div>
                  <div className="profit-label">Total Profit</div>
                  <div style={{ fontSize: 11, color: "rgba(0,0,0,0.5)", marginTop: 2 }}>Demo session</div>
                </div>
                <div className="profit-num">${profit.toFixed(2)}</div>
              </div>
            </div>
          )}

          {tab === 3 && (
            <div>
              <div className="section-title">AI BUSINESS COACH</div>
              <div className="section-sub">TELL US HOW IT'S GOING → GET INSTANT ADVICE</div>
              <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#888", textTransform: "uppercase", marginBottom: 6 }}>Current Profit ($)</div>
              <input type="number" className="num-input" value={profit} onChange={e => setProfit(parseFloat(e.target.value) || 0)} />
              <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#888", textTransform: "uppercase", marginBottom: 6 }}>How's your shop going?</div>
              <textarea className="textarea" value={note} onChange={e => setNote(e.target.value)}
                placeholder="e.g. I posted 5 listings last week, got 40 views but zero sales..." />
              <button className="big-btn" onClick={doCoach} disabled={loading || !note.trim()}
                style={{ background: "#00C853", borderColor: "#00C853" }}>
                {loading ? "THINKING..." : "GET COACHING →"}
              </button>
              {coaching && (
                <div className="stream-box" style={{ borderColor: "#00C853" }}>
                  {coaching}
                  {loading && <span className="cursor" style={{ background: "#00C853" }} />}
                </div>
              )}
              <div className="checklist">
                <div className="check-title">SETUP CHECKLIST</div>
                {[
                  ["✅", "Create free Etsy seller account", true],
                  ["✅", "Sign up for Printful (free)", true],
                  ["⬜", "Connect Printful to Etsy", false],
                  ["⬜", "Upload first 5 listings", false],
                  ["⬜", "Share on Pinterest for free traffic", false],
                  ["⬜", "Make your first sale 🎉", false],
                ].map(([icon, step, done]) => (
                  <div key={step} className="check-item">
                    <span>{icon}</span>
                    <span style={{ color: done ? "#00C853" : "#555", textDecoration: done ? "line-through" : "none" }}>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
