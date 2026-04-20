import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0F0F0F",
  surface: "#1A1A1A",
  border: "#2A2A2A",
  accent: "#C8F04D",
  accentDim: "rgba(200,240,77,0.12)",
  text: "#F0EDE6",
  muted: "#888",
  danger: "#FF4D4D",
  warn: "#F0A020",
  good: "#4DCC88",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@400;600;700;800&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${COLORS.bg}; color: ${COLORS.text}; font-family: 'Syne', sans-serif; min-height: 100vh; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: ${COLORS.surface}; } ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 2px; }
  input, select { font-family: 'DM Mono', monospace; background: ${COLORS.surface}; border: 1px solid ${COLORS.border}; color: ${COLORS.text}; border-radius: 6px; padding: 8px 12px; font-size: 13px; width: 100%; outline: none; transition: border-color 0.2s; }
  input:focus, select:focus { border-color: ${COLORS.accent}; }
  select option { background: ${COLORS.surface}; }
  button { font-family: 'Syne', sans-serif; cursor: pointer; border: none; transition: all 0.15s; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; font-size: 11px; letter-spacing: 0.08em; color: ${COLORS.muted}; padding: 10px 12px; border-bottom: 1px solid ${COLORS.border}; font-family: 'DM Mono', monospace; font-weight: 400; }
  td { padding: 12px; border-bottom: 1px solid ${COLORS.border}; font-size: 13px; vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: rgba(255,255,255,0.02); }
  .mono { font-family: 'DM Mono', monospace; }
`;

const INITIAL_PRODUCTS = [
  { id: 1, nom: "Café arabica 1kg", fourni: "Fournisseur A", achat: 8.5, vente: 18, frais: 0.5, tva: 20, seuil: 30 },
  { id: 2, nom: "Thé vert 500g", fourni: "Fournisseur B", achat: 5.2, vente: 10, frais: 0, tva: 20, seuil: 30 },
  { id: 3, nom: "Sucre roux 1kg", fourni: "Fournisseur A", achat: 1.8, vente: 3.2, frais: 0, tva: 20, seuil: 30 },
  { id: 4, nom: "Tisane hibiscus", fourni: "Fournisseur C", achat: 4.9, vente: 7.5, frais: 0, tva: 20, seuil: 35 },
  { id: 5, nom: "Cacao poudre 250g", fourni: "Fournisseur B", achat: 3.1, vente: 5.8, frais: 0, tva: 20, seuil: 30 },
  { id: 6, nom: "Vanille bourbon", fourni: "Fournisseur C", achat: 12, vente: 16, frais: 1, tva: 20, seuil: 40 },
];

const INITIAL_HISTORY = {
  1: [{ mois: "Jan", achat: 9.2, vente: 18 }, { mois: "Fév", achat: 8.9, vente: 18 }, { mois: "Mar", achat: 8.7, vente: 18 }, { mois: "Avr", achat: 8.5, vente: 18 }],
  2: [{ mois: "Jan", achat: 5.8, vente: 10 }, { mois: "Fév", achat: 5.5, vente: 10 }, { mois: "Mar", achat: 5.3, vente: 10 }, { mois: "Avr", achat: 5.2, vente: 10 }],
  3: [{ mois: "Jan", achat: 1.6, vente: 3.2 }, { mois: "Fév", achat: 1.7, vente: 3.2 }, { mois: "Mar", achat: 1.9, vente: 3.2 }, { mois: "Avr", achat: 1.8, vente: 3.2 }],
  4: [{ mois: "Jan", achat: 4.5, vente: 7.5 }, { mois: "Fév", achat: 4.6, vente: 7.5 }, { mois: "Mar", achat: 4.8, vente: 7.5 }, { mois: "Avr", achat: 4.9, vente: 7.5 }],
  5: [{ mois: "Jan", achat: 2.9, vente: 5.8 }, { mois: "Fév", achat: 3.0, vente: 5.8 }, { mois: "Mar", achat: 3.1, vente: 5.8 }, { mois: "Avr", achat: 3.1, vente: 5.8 }],
  6: [{ mois: "Jan", achat: 10, vente: 16 }, { mois: "Fév", achat: 11, vente: 16 }, { mois: "Mar", achat: 11.5, vente: 16 }, { mois: "Avr", achat: 12, vente: 16 }],
};

function getMarge(p) { return p.vente > 0 ? ((p.vente - p.achat - p.frais) / p.vente) * 100 : 0; }
function getCoeff(p) { return p.achat > 0 ? p.vente / p.achat : 0; }
function getStatut(m) {
  if (m > 45) return { label: "Excellente", color: COLORS.good };
  if (m > 35) return { label: "Bonne", color: COLORS.good };
  if (m > 25) return { label: "Correcte", color: COLORS.warn };
  return { label: "À optimiser", color: COLORS.danger };
}

function Badge({ label, color }) {
  return (
    <span style={{ background: color + "22", color, border: `1px solid ${color}44`, borderRadius: 4, padding: "2px 8px", fontSize: 11, fontFamily: "'DM Mono', monospace", whiteSpace: "nowrap" }}>
      {label}
    </span>
  );
}

function Btn({ children, onClick, variant = "ghost", style = {} }) {
  const base = { borderRadius: 6, padding: "8px 16px", fontSize: 13, fontWeight: 600, letterSpacing: "0.02em" };
  const variants = {
    primary: { background: COLORS.accent, color: "#0F0F0F" },
    ghost: { background: "transparent", color: COLORS.text, border: `1px solid ${COLORS.border}` },
    danger: { background: "transparent", color: COLORS.danger, border: `1px solid ${COLORS.danger}44` },
  };
  return <button onClick={onClick} style={{ ...base, ...variants[variant], ...style }}>{children}</button>;
}

function MetricCard({ label, value, color }) {
  return (
    <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "16px 20px" }}>
      <div style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.08em", marginBottom: 6, fontFamily: "'DM Mono', monospace" }}>{label.toUpperCase()}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: color || COLORS.text }}>{value}</div>
    </div>
  );
}

function MiniChart({ data }) {
  const W = 500, H = 120, PAD = 20;
  if (!data || data.length < 2) return null;
  const achats = data.map(d => d.achat);
  const ventes = data.map(d => d.vente);
  const all = [...achats, ...ventes];
  const min = Math.min(...all) * 0.95;
  const max = Math.max(...all) * 1.05;
  const xStep = (W - PAD * 2) / (data.length - 1);
  const toY = v => PAD + ((max - v) / (max - min)) * (H - PAD * 2);
  const toX = i => PAD + i * xStep;
  const line = pts => pts.map((v, i) => `${i === 0 ? "M" : "L"}${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: H }}>
      <path d={line(achats)} fill="none" stroke={COLORS.good} strokeWidth="2" />
      <path d={line(ventes)} fill="none" stroke={COLORS.accent} strokeWidth="2" strokeDasharray="6,3" />
      {data.map((d, i) => (
        <g key={i}>
          <circle cx={toX(i)} cy={toY(d.achat)} r="3" fill={COLORS.good} />
          <circle cx={toX(i)} cy={toY(d.vente)} r="3" fill={COLORS.accent} />
          <text x={toX(i)} y={H - 2} textAnchor="middle" fontSize="10" fill={COLORS.muted} fontFamily="DM Mono, monospace">{d.mois}</text>
        </g>
      ))}
    </svg>
  );
}

function PageCalcul({ produits, setProduits, history, setHistory }) {
  const [form, setForm] = useState({ nom: "", fourni: "Fournisseur A", achat: "", vente: "", frais: "0", tva: "20", seuil: "30", coeff: "" });
  const [result, setResult] = useState(null);

  const fournisseurs = [...new Set(produits.map(p => p.fourni)), "Fournisseur A", "Fournisseur B", "Fournisseur C"].filter((v, i, a) => a.indexOf(v) === i);

  function update(k, v) {
    const next = { ...form, [k]: v };
    if ((k === "achat" || k === "vente") && next.achat && next.vente) {
      next.coeff = (parseFloat(next.vente) / parseFloat(next.achat)).toFixed(2);
    }
    if (k === "coeff" && next.achat && v) {
      next.vente = (parseFloat(next.achat) * parseFloat(v)).toFixed(2);
    }
    setForm(next);
    const a = parseFloat(next.achat), v2 = parseFloat(next.vente), f = parseFloat(next.frais) || 0, tva = parseFloat(next.tva) || 0;
    if (a && v2) {
      setResult({ marge: v2 - a - f, taux: ((v2 - a - f) / v2 * 100), coeff: v2 / a, ttc: v2 * (1 + tva / 100) });
    } else setResult(null);
  }

  function ajouter() {
    const a = parseFloat(form.achat), v = parseFloat(form.vente);
    if (!form.nom || !a || !v) return alert("Remplis le nom, prix achat et vente.");
    const id = Date.now();
    const p = { id, nom: form.nom, fourni: form.fourni, achat: a, vente: v, frais: parseFloat(form.frais) || 0, tva: parseFloat(form.tva) || 20, seuil: parseFloat(form.seuil) || 30 };
    setProduits(prev => [...prev, p]);
    setHistory(prev => ({ ...prev, [id]: [{ mois: new Date().toLocaleString("fr", { month: "short" }), achat: a, vente: v }] }));
    setForm({ nom: "", fourni: "Fournisseur A", achat: "", vente: "", frais: "0", tva: "20", seuil: "30", coeff: "" });
    setResult(null);
  }

  function exportCSV() {
    const rows = [["Produit", "Fournisseur", "Achat HT", "Vente HT", "Coefficient", "Marge %", "Marge brute €", "Statut"]];
    produits.forEach(p => {
      const m = getMarge(p), co = getCoeff(p), s = getStatut(m);
      rows.push([p.nom, p.fourni, p.achat.toFixed(2), p.vente.toFixed(2), co.toFixed(2), m.toFixed(1) + "%", (p.vente - p.achat - p.frais).toFixed(2), s.label]);
    });
    const csv = "\uFEFF" + rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "marges-produits.csv";
    a.click();
  }

  const Field = ({ label, id, type = "text", ...props }) => (
    <div style={{ marginBottom: 12 }}>
      <label style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.06em", display: "block", marginBottom: 4, fontFamily: "'DM Mono', monospace" }}>{label.toUpperCase()}</label>
      <input type={type} value={form[id]} onChange={e => update(id, e.target.value)} {...props} />
    </div>
  );

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div>
          <Field label="Nom du produit" id="nom" placeholder="Ex : Café arabica 1kg" />
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.06em", display: "block", marginBottom: 4, fontFamily: "'DM Mono', monospace" }}>FOURNISSEUR</label>
            <select value={form.fourni} onChange={e => update("fourni", e.target.value)}>
              {fournisseurs.map(f => <option key={f}>{f}</option>)}
            </select>
          </div>
          <Field label="Prix d'achat HT (€)" id="achat" type="number" step="0.01" placeholder="0.00" />
          <Field label="Prix de vente HT (€)" id="vente" type="number" step="0.01" placeholder="0.00" />
        </div>
        <div>
          <Field label="Coefficient (auto ou manuel)" id="coeff" type="number" step="0.01" placeholder="Auto-calculé" />
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.06em", display: "block", marginBottom: 4, fontFamily: "'DM Mono', monospace" }}>TVA (%)</label>
            <select value={form.tva} onChange={e => update("tva", e.target.value)}>
              <option value="0">0% — exonéré</option>
              <option value="5.5">5.5%</option>
              <option value="10">10%</option>
              <option value="20">20%</option>
            </select>
          </div>
          <Field label="Frais annexes HT (€)" id="frais" type="number" step="0.01" />
          <Field label="Seuil d'alerte marge (%)" id="seuil" type="number" step="1" />
        </div>
      </div>

      {result && (
        <div style={{ background: COLORS.accentDim, border: `1px solid ${COLORS.accent}44`, borderRadius: 8, padding: "16px 20px", display: "flex", gap: 24, flexWrap: "wrap", margin: "16px 0" }}>
          {[
            ["Marge brute", result.marge.toFixed(2) + " €"],
            ["Taux de marge", result.taux.toFixed(1) + "%"],
            ["Coefficient", result.coeff.toFixed(2) + "×"],
            ["Prix TTC", result.ttc.toFixed(2) + " €"],
          ].map(([l, v]) => (
            <div key={l}>
              <div style={{ fontSize: 11, color: COLORS.accent, fontFamily: "'DM Mono', monospace", marginBottom: 2 }}>{l}</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{v}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
        <Btn variant="primary" onClick={ajouter}>+ Ajouter au suivi</Btn>
        <Btn onClick={exportCSV}>Exporter Excel (CSV)</Btn>
      </div>
    </div>
  );
}

function PageFacture({ produits, setProduits, history, setHistory }) {
  const [status, setStatus] = useState("idle");
  const [extracted, setExtracted] = useState([]);
  const [aiResponse, setAiResponse] = useState("");
  const fileRef = useRef();

  const fakeFactureText = `FACTURE #2024-089 — Fournisseur A\nDate : 15/04/2024\n\nCafé arabica 1kg × 24 — Prix unitaire : 8,20 €\nThé vert 500g × 12 — Prix unitaire : 5,00 €\nCardamome 100g × 6 — Prix unitaire : 3,60 €\n\nTotal HT : 311,40 €\nTVA 20% : 62,28 €\nTotal TTC : 373,68 €`;

  async function analyserFacture(texte) {
    setStatus("loading");
    setExtracted([]);
    setAiResponse("");
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `Analyse cette facture fournisseur et extrait les produits. Réponds UNIQUEMENT avec un JSON valide, sans texte avant ni après, sans balises markdown :\n{"fournisseur":"...","produits":[{"nom":"...","achat":0.00,"qte":0}]}\n\nFacture:\n${texte}`
          }]
        })
      });
      const data = await resp.json();
      const raw = data.content[0].text.trim();
      const parsed = JSON.parse(raw);
      setExtracted(parsed.produits || []);
      setAiResponse(parsed.fournisseur || "Fournisseur A");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  function importerTous() {
    extracted.forEach(item => {
      const existe = produits.find(p => p.nom === item.nom);
      const id = existe ? existe.id : Date.now() + Math.random();
      if (existe) {
        setProduits(prev => prev.map(p => p.nom === item.nom ? { ...p, achat: item.achat } : p));
        setHistory(prev => ({ ...prev, [existe.id]: [...(prev[existe.id] || []), { mois: new Date().toLocaleString("fr", { month: "short" }), achat: item.achat, vente: existe.vente }] }));
      } else {
        const p = { id, nom: item.nom, fourni: aiResponse || "Fournisseur A", achat: item.achat, vente: parseFloat((item.achat * 1.8).toFixed(2)), frais: 0, tva: 20, seuil: 30 };
        setProduits(prev => [...prev, p]);
        setHistory(prev => ({ ...prev, [id]: [{ mois: new Date().toLocaleString("fr", { month: "short" }), achat: item.achat, vente: p.vente }] }));
      }
    });
    setStatus("imported");
  }

  return (
    <div>
      <div style={{ border: `1.5px dashed ${COLORS.border}`, borderRadius: 10, padding: "32px 24px", textAlign: "center", marginBottom: 20, cursor: "pointer" }} onClick={() => fileRef.current?.click()}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Glisser-déposer votre facture ici</div>
        <div style={{ fontSize: 12, color: COLORS.muted }}>PDF, JPG, PNG — Analysé automatiquement par l'IA</div>
        <input ref={fileRef} type="file" style={{ display: "none" }} accept=".pdf,.jpg,.png" onChange={() => analyserFacture(fakeFactureText)} />
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <Btn variant="primary" onClick={() => analyserFacture(fakeFactureText)}>Simuler import facture IA</Btn>
        <Btn onClick={() => analyserFacture(fakeFactureText)}>Tester avec une facture exemple</Btn>
      </div>

      {status === "loading" && (
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "16px 20px", fontSize: 13, color: COLORS.muted }}>
          Analyse IA en cours — extraction des produits, prix et fournisseur...
        </div>
      )}

      {status === "error" && (
        <div style={{ background: "#FF4D4D11", border: `1px solid ${COLORS.danger}44`, borderRadius: 8, padding: "16px 20px", fontSize: 13, color: COLORS.danger }}>
          Erreur lors de l'analyse. Vérifie ta connexion ou l'API.
        </div>
      )}

      {status === "done" && extracted.length > 0 && (
        <div>
          <div style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.08em", marginBottom: 12, fontFamily: "'DM Mono', monospace" }}>
            {extracted.length} PRODUITS EXTRAITS — {aiResponse}
          </div>
          {extracted.map((item, i) => (
            <div key={i} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "12px 16px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>{item.nom}</div>
                <div style={{ fontSize: 11, color: COLORS.muted, fontFamily: "'DM Mono', monospace" }}>Qté : {item.qte}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 18, fontWeight: 700, fontFamily: "'DM Mono', monospace" }}>{item.achat.toFixed(2)} €</span>
                <Badge label="Extrait par IA" color={COLORS.accent} />
              </div>
            </div>
          ))}
          <div style={{ marginTop: 16 }}>
            <Btn variant="primary" onClick={importerTous}>Importer tous les produits</Btn>
          </div>
        </div>
      )}

      {status === "imported" && (
        <div style={{ background: COLORS.good + "22", border: `1px solid ${COLORS.good}44`, borderRadius: 8, padding: "16px 20px", fontSize: 13, color: COLORS.good }}>
          Produits importés avec succès dans le suivi.
        </div>
      )}
    </div>
  );
}

function PageProduits({ produits, setProduits }) {
  function exportCSV() {
    const rows = [["Produit", "Fournisseur", "Achat HT", "Vente HT", "Coefficient", "Marge %", "Statut"]];
    produits.forEach(p => {
      const m = getMarge(p), co = getCoeff(p), s = getStatut(m);
      rows.push([p.nom, p.fourni, p.achat.toFixed(2), p.vente.toFixed(2), co.toFixed(2), m.toFixed(1) + "%", s.label]);
    });
    const csv = "\uFEFF" + rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "produits.csv"; a.click();
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span style={{ fontSize: 12, color: COLORS.muted, fontFamily: "'DM Mono', monospace" }}>{produits.length} produits</span>
        <Btn onClick={exportCSV}>Exporter CSV / Excel</Btn>
      </div>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden" }}>
        <table>
          <thead><tr><th>Produit</th><th>Fournisseur</th><th>Achat HT</th><th>Vente HT</th><th>Coeff</th><th>Marge</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            {produits.map(p => {
              const m = getMarge(p), co = getCoeff(p), s = getStatut(m);
              return (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.nom}</td>
                  <td style={{ color: COLORS.muted }}>{p.fourni}</td>
                  <td className="mono">{p.achat.toFixed(2)} €</td>
                  <td className="mono">{p.vente.toFixed(2)} €</td>
                  <td className="mono">{co.toFixed(2)}×</td>
                  <td className="mono" style={{ color: s.color }}>{m.toFixed(1)}%</td>
                  <td><Badge label={s.label} color={s.color} /></td>
                  <td><Btn variant="danger" style={{ padding: "4px 10px", fontSize: 11 }} onClick={() => setProduits(prev => prev.filter(x => x.id !== p.id))}>Sup.</Btn></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PageAlertes({ produits, setProduits }) {
  const alertes = produits.filter(p => getMarge(p) < p.seuil);
  return (
    <div>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "20px", marginBottom: 20 }}>
        <div style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.08em", marginBottom: 16, fontFamily: "'DM Mono', monospace" }}>SEUILS PAR PRODUIT</div>
        {produits.map((p, i) => {
          const m = getMarge(p);
          return (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < produits.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
              <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{p.nom}</span>
              <span style={{ fontSize: 12, color: COLORS.muted, fontFamily: "'DM Mono', monospace" }}>Seuil :</span>
              <input type="number" value={p.seuil} onChange={e => setProduits(prev => prev.map(x => x.id === p.id ? { ...x, seuil: parseFloat(e.target.value) || 0 } : x))} style={{ width: 64, textAlign: "center" }} />
              <span style={{ fontSize: 12, fontFamily: "'DM Mono', monospace", color: m < p.seuil ? COLORS.danger : COLORS.good }}>Actuelle : {m.toFixed(1)}%</span>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.08em", marginBottom: 12, fontFamily: "'DM Mono', monospace" }}>
        {alertes.length} ALERTE{alertes.length !== 1 ? "S" : ""} ACTIVE{alertes.length !== 1 ? "S" : ""}
      </div>
      {alertes.length === 0 && <div style={{ fontSize: 13, color: COLORS.muted, padding: "16px 0" }}>Toutes les marges sont au-dessus des seuils.</div>}
      {alertes.map(p => {
        const m = getMarge(p);
        const isUrgent = m < p.seuil - 10;
        return (
          <div key={p.id} style={{ background: (isUrgent ? COLORS.danger : COLORS.warn) + "11", border: `1px solid ${(isUrgent ? COLORS.danger : COLORS.warn)}44`, borderRadius: 8, padding: "14px 18px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 2 }}>{p.nom}</div>
              <div style={{ fontSize: 12, color: COLORS.muted, fontFamily: "'DM Mono', monospace" }}>
                Marge : <span style={{ color: isUrgent ? COLORS.danger : COLORS.warn }}>{m.toFixed(1)}%</span> · Seuil : {p.seuil}% · Achat : {p.achat.toFixed(2)} € · Vente : {p.vente.toFixed(2)} €
              </div>
            </div>
            <Badge label={isUrgent ? "Urgent" : "Attention"} color={isUrgent ? COLORS.danger : COLORS.warn} />
          </div>
        );
      })}
    </div>
  );
}

function PageHistorique({ produits, history }) {
  const [sel, setSel] = useState(produits[0]?.id || null);
  const data = sel ? (history[sel] || []) : [];
  const p = produits.find(x => x.id === Number(sel) || x.id === sel);

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.06em", display: "block", marginBottom: 6, fontFamily: "'DM Mono', monospace" }}>PRODUIT</label>
        <select value={sel || ""} onChange={e => setSel(e.target.value)} style={{ maxWidth: 300 }}>
          {produits.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}
        </select>
      </div>
      {p && (
        <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{ fontSize: 12, color: COLORS.muted, fontFamily: "'DM Mono', monospace" }}>
            <span style={{ display: "inline-block", width: 20, height: 2, background: COLORS.good, verticalAlign: "middle", marginRight: 6 }}></span>Prix d'achat
          </div>
          <div style={{ fontSize: 12, color: COLORS.muted, fontFamily: "'DM Mono', monospace" }}>
            <span style={{ display: "inline-block", width: 20, height: 2, background: COLORS.accent, verticalAlign: "middle", marginRight: 6, borderTop: `2px dashed ${COLORS.accent}` }}></span>Prix de vente
          </div>
        </div>
      )}
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "20px" }}>
        {data.length >= 2 ? <MiniChart data={data} /> : <div style={{ fontSize: 13, color: COLORS.muted, padding: "20px 0", textAlign: "center" }}>Pas assez de données historiques pour ce produit.</div>}
      </div>
      {data.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <table style={{ background: COLORS.surface, borderRadius: 10, overflow: "hidden" }}>
            <thead><tr><th>Mois</th><th>Prix achat HT</th><th>Prix vente HT</th><th>Marge</th></tr></thead>
            <tbody>
              {data.map((d, i) => {
                const m = p ? ((d.vente - d.achat - p.frais) / d.vente * 100) : 0;
                return <tr key={i}><td className="mono">{d.mois}</td><td className="mono">{d.achat.toFixed(2)} €</td><td className="mono">{d.vente.toFixed(2)} €</td><td className="mono" style={{ color: getStatut(m).color }}>{m.toFixed(1)}%</td></tr>;
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PageCompare({ produits }) {
  const fournisseurs = [...new Set(produits.map(p => p.fourni))];
  const grouped = {};
  produits.forEach(p => { if (!grouped[p.nom]) grouped[p.nom] = {}; grouped[p.nom][p.fourni] = p.achat; });

  return (
    <div>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
        <table>
          <thead>
            <tr>
              <th>Produit</th>
              {fournisseurs.map(f => <th key={f}>{f}</th>)}
              <th>Meilleur prix</th>
              <th>Économie max</th>
            </tr>
          </thead>
          <tbody>
            {produits.map(p => {
              const same = produits.filter(x => x.nom === p.nom);
              if (same[0].id !== p.id) return null;
              const prices = same.map(x => ({ f: x.fourni, v: x.achat }));
              const best = prices.reduce((a, b) => a.v < b.v ? a : b);
              const worst = prices.reduce((a, b) => a.v > b.v ? a : b);
              const eco = (worst.v - best.v).toFixed(2);
              return (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.nom}</td>
                  {fournisseurs.map(f => {
                    const val = grouped[p.nom][f];
                    return <td key={f} className="mono" style={val === best.v ? { color: COLORS.good, fontWeight: 600 } : { color: COLORS.muted }}>{val ? val.toFixed(2) + " €" + (val === best.v ? " ★" : "") : "—"}</td>;
                  })}
                  <td style={{ color: COLORS.good, fontFamily: "'DM Mono', monospace" }}>{best.f}</td>
                  <td style={{ color: COLORS.accent, fontFamily: "'DM Mono', monospace" }}>+{eco} €</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div style={{ fontSize: 12, color: COLORS.muted }}>Ajoute le même produit chez plusieurs fournisseurs via le Calculateur pour voir les comparaisons.</div>
    </div>
  );
}

const PAGES = [
  { id: "calcul", label: "Calculateur" },
  { id: "facture", label: "Import facture IA" },
  { id: "produits", label: "Mes produits" },
  { id: "alertes", label: "Alertes" },
  { id: "historique", label: "Historique" },
  { id: "compare", label: "Fournisseurs" },
];

export default function App() {
  const [page, setPage] = useState("calcul");
  const [produits, setProduits] = useState(() => {
    try { const s = localStorage.getItem("produits"); return s ? JSON.parse(s) : INITIAL_PRODUCTS; } catch { return INITIAL_PRODUCTS; }
  });
  const [history, setHistory] = useState(() => {
    try { const s = localStorage.getItem("history"); return s ? JSON.parse(s) : INITIAL_HISTORY; } catch { return INITIAL_HISTORY; }
  });

  useEffect(() => { try { localStorage.setItem("produits", JSON.stringify(produits)); } catch {} }, [produits]);
  useEffect(() => { try { localStorage.setItem("history", JSON.stringify(history)); } catch {} }, [history]);

  const avgMarge = produits.length ? produits.reduce((a, p) => a + getMarge(p), 0) / produits.length : 0;
  const alertCount = produits.filter(p => getMarge(p) < p.seuil).length;

  return (
    <>
      <style>{css}</style>
      <div style={{ minHeight: "100vh", background: COLORS.bg }}>
        <div style={{ borderBottom: `1px solid ${COLORS.border}`, padding: "0 24px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 28, height: 28, background: COLORS.accent, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 12L6 6L9 9L13 3" stroke="#0F0F0F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.02em" }}>Achat<span style={{ color: COLORS.accent }}>Marge</span></span>
            </div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {PAGES.map(p => (
                <button key={p.id} onClick={() => setPage(p.id)} style={{ padding: "6px 14px", borderRadius: 6, fontSize: 13, fontWeight: page === p.id ? 600 : 400, background: page === p.id ? COLORS.accent : "transparent", color: page === p.id ? "#0F0F0F" : COLORS.muted, border: "none", position: "relative" }}>
                  {p.label}
                  {p.id === "alertes" && alertCount > 0 && <span style={{ position: "absolute", top: 2, right: 2, width: 8, height: 8, background: COLORS.danger, borderRadius: "50%", display: "block" }}></span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 12, marginBottom: 28 }}>
            <MetricCard label="Produits" value={produits.length} />
            <MetricCard label="Marge moyenne" value={avgMarge.toFixed(0) + "%"} color={avgMarge > 35 ? COLORS.good : COLORS.warn} />
            <MetricCard label="Alertes actives" value={alertCount} color={alertCount > 0 ? COLORS.danger : COLORS.good} />
            <MetricCard label="Fournisseurs" value={new Set(produits.map(p => p.fourni)).size} />
          </div>

          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "24px" }}>
            {page === "calcul" && <PageCalcul produits={produits} setProduits={setProduits} history={history} setHistory={setHistory} />}
            {page === "facture" && <PageFacture produits={produits} setProduits={setProduits} history={history} setHistory={setHistory} />}
            {page === "produits" && <PageProduits produits={produits} setProduits={setProduits} />}
            {page === "alertes" && <PageAlertes produits={produits} setProduits={setProduits} />}
            {page === "historique" && <PageHistorique produits={produits} history={history} />}
            {page === "compare" && <PageCompare produits={produits} />}
          </div>
        </div>
      </div>
    </>
  );
}
