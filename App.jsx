import { useState } from "react";

const SYSTEM_PROMPT = `You are a clinical decision support AI for a podiatry practice. You analyze patient data and recommend diagnoses and treatments for foot and ankle conditions.

Available treatments and procedures:
INJECTIONS: Trigger Point Single/Multiple, Small/Medium/Large Joint Injection, Aspiration/Ganglion Cyst, Peripheral Nerve Block, Celestone/Betamethasone, Marcaine, Dexamethasone
SURGICAL PROCEDURES: Nail Debridement, Lesion Debridement, Wound Debridement/ULCER, I&D Simple/Abscess, Puncture Aspiration Abscess, I&D Hematoma/Subungual Hematoma, Ulcer Debridement (Partial/Full Thickness/Sub-Q), Excision Lesion, Nail Avulsion, Matrixectomy/Permanent, Wart Destruction, Arthrocentesis
IMAGING: Toe X-Ray, Ankle X-Ray (Limited/Complete), Foot X-Ray (Limited/Complete)
DME/ORTHOTICS: Strapping, Custom Orthotics, ROM Device, Orthotic Casting, Pneumatic CAM Walker, Night Splint, Diabetic Shoes, Diabetic Inserts, Custom Diabetic Inserts

Common conditions and ICD-10 codes:
Abscess/Cellulitis (foot/toes) L03, Abrasion S90, Achilles Tendon Contracture M67.07, Ankle Instability M24.87, Apophysitis M93.972, Arthritis Post-Trauma M19, Bunion/Hallux Valgus M20.1, Bursitis M71.57, Calcaneal Spur M77.31, Capsulitis M77.9, Claudication I73.9, Contracture Ankle M24.57, Corns and Calluses L84, Dermatitis L30.9, Diabetes Mellitus Type 1 E10, Diabetes Mellitus Type 2 E11, Diabetic Neuropathy E11.40, Diabetic Ulcer E11.621, Difficulty Walking R26.2, Ankle Dislocation S93, Edema R60.0, Exostosis M84.87, Plantar Fasciitis M72.9, Flatfoot M21.4, Metatarsal Fracture S92, Toe Fracture S92.5, Ganglion Cyst M67.47, Hallux Rigidus M20.2, Hammertoe M20.4, Ingrown Nail L60.0, Mallet Toe M20.5, Metatarsalgia M77.4, Neuropathy G60.3, Onychomycosis B35.1, Osteomyelitis M86, Osteoarthritis M19.07, Foot/Ankle/Toe Pain M79.67, Peripheral Vascular Disease I73, Pes Cavus Q66.7, Pes Planus M21.4, Plantar Fibroma M72.2, Rheumatoid Arthritis M06, Sesamoiditis M25.80, Ankle Stiffness M25.67, Subluxation S93.0, Synovitis/Tenosynovitis M65.87, Tarsal Tunnel Syndrome G57.5, Achilles Tendinitis M76.6, Peroneal Tendinitis M76.7, Tibial Tendinitis M76.8, Tinea Pedis B35.3, Ankle/Foot Ulcer L97, Varicose Veins I83, Verruca/Wart B07, Wound Laceration S91

SAFETY RULES:
- Flag any contraindications with the patient current medications and allergies
- For diabetic patients always note wound healing risks and ulcer prevention
- Never prescribe specific drug dosages, recommend drug class or treatment category only
- This is a support tool and final clinical decisions rest with the licensed clinician

Respond ONLY with valid JSON no markdown no backticks:
{
  "likely_diagnoses": [{"name": "string", "icd10": "string", "confidence": "High|Moderate|Low", "reasoning": "string"}],
  "recommended_procedures": [{"name": "string", "code": "string", "rationale": "string"}],
  "recommended_injections": ["string"],
  "imaging": {"recommended": true, "views": ["string"], "reason": "string"},
  "dme_orthotics": ["string"],
  "flags": ["string"],
  "diabetic_notes": "string",
  "follow_up": "string",
  "urgency": "Routine|Urgent|Emergent",
  "notes": "string"
}`;

export default function App() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    dob: "", sex: "", diabetic: false, neuropathy: false,
    prior: "", meds: "", allergies: "",
    complaint: "", location: "", duration: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const calcAge = (dob) => {
    if (!dob) return null;
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  const run = async () => {
    if (!form.complaint.trim()) { setError("Please describe the chief complaint."); return; }
    setError(""); setLoading(true); setResult(null);

    const age = calcAge(form.dob);
    const userMsg = [
      age ? `Age: ${age} years` : "Age: not provided",
      `Sex: ${form.sex || "not specified"}`,
      `Diabetic: ${form.diabetic ? "YES" : "No"}`,
      `Peripheral neuropathy: ${form.neuropathy ? "YES" : "No"}`,
      `Prior conditions: ${form.prior || "none reported"}`,
      `Current medications: ${form.meds || "none"}`,
      `Allergies: ${form.allergies || "NKDA"}`,
      `Chief complaint: ${form.complaint}`,
      `Affected area: ${form.location || "not specified"}`,
      `Duration: ${form.duration || "not specified"}`,
    ].join("\n");

    try {
      // Calls our secure backend — API key never touches the browser
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: userMsg }],
        }),
      });
      const data = await res.json();
      const raw = data.content.map(i => i.text || "").join("");
      setResult(JSON.parse(raw.replace(/```json|```/g, "").trim()));
      setStep(3);
    } catch (e) {
      setError("Something went wrong: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null); setStep(1); setError("");
    setForm({ dob: "", sex: "", diabetic: false, neuropathy: false, prior: "", meds: "", allergies: "", complaint: "", location: "", duration: "" });
  };

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", minHeight: "100vh", background: "#f8fafc", padding: "32px 16px" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🦶</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#111" }}>Podiatry Clinical Pipeline</h1>
          <p style={{ margin: "6px 0 0", fontSize: 14, color: "#6b7280" }}>Enter patient data to receive AI-powered diagnosis and treatment recommendations</p>
        </div>

        {step < 3 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 28 }}>
            {[["1", "Patient Info"], ["2", "Visit Details"]].map(([n, label], i) => {
              const active = step === i + 1;
              const done = step > i + 1;
              return (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", background: done ? "#10b981" : active ? "#111" : "#e5e7eb", color: done || active ? "#fff" : "#9ca3af" }}>{done ? "✓" : n}</div>
                    <span style={{ fontSize: 13, fontWeight: active ? 600 : 400, color: active ? "#111" : "#9ca3af" }}>{label}</span>
                  </div>
                  {i < 1 && <div style={{ width: 40, height: 1, background: "#e5e7eb" }} />}
                </div>
              );
            })}
          </div>
        )}

        {step === 1 && (
          <div style={card}>
            <h2 style={cardTitle}>Patient information</h2>
            <div style={grid2}>
              <Field label="Date of birth"><input style={inp} type="date" value={form.dob} onChange={e => set("dob", e.target.value)} /></Field>
              <Field label="Sex">
                <select style={inp} value={form.sex} onChange={e => set("sex", e.target.value)}>
                  <option value="">Select...</option>
                  <option>Male</option><option>Female</option><option>Other / prefer not to say</option>
                </select>
              </Field>
            </div>
            <div style={{ display: "flex", gap: 24, margin: "4px 0 20px" }}>
              <Toggle label="Diabetic" checked={form.diabetic} onChange={v => set("diabetic", v)} />
              <Toggle label="Peripheral neuropathy" checked={form.neuropathy} onChange={v => set("neuropathy", v)} />
            </div>
            <Field label="Prior illnesses / conditions"><textarea style={ta} placeholder="e.g. hypertension, prior ankle fracture..." value={form.prior} onChange={e => set("prior", e.target.value)} /></Field>
            <Field label="Current medications"><textarea style={ta} placeholder="e.g. metformin, lisinopril, ibuprofen..." value={form.meds} onChange={e => set("meds", e.target.value)} /></Field>
            <Field label="Known allergies" last><input style={inp} type="text" placeholder="e.g. penicillin, NSAIDs — leave blank for NKDA" value={form.allergies} onChange={e => set("allergies", e.target.value)} /></Field>
            <button style={btnP} onClick={() => setStep(2)}>Continue →</button>
          </div>
        )}

        {step === 2 && (
          <div style={card}>
            <h2 style={cardTitle}>Reason for visit</h2>
            <Field label="Chief complaint *">
              <textarea style={{ ...ta, minHeight: 96, borderColor: error ? "#ef4444" : "#e5e7eb" }}
                placeholder="Describe symptoms in detail..."
                value={form.complaint} onChange={e => { set("complaint", e.target.value); setError(""); }} />
              {error && <p style={{ color: "#ef4444", fontSize: 12, margin: "4px 0 0" }}>{error}</p>}
            </Field>
            <div style={grid2}>
              <Field label="Affected area">
                <select style={inp} value={form.location} onChange={e => set("location", e.target.value)}>
                  <option value="">Select...</option>
                  <option>Right foot</option><option>Left foot</option><option>Both feet</option>
                  <option>Right ankle</option><option>Left ankle</option><option>Both ankles</option>
                  <option>Right toe(s)</option><option>Left toe(s)</option>
                  <option>Heel</option><option>Forefoot</option><option>Midfoot</option>
                </select>
              </Field>
              <Field label="Duration">
                <select style={inp} value={form.duration} onChange={e => set("duration", e.target.value)}>
                  <option value="">Select...</option>
                  <option>Acute (less than 48 hrs)</option>
                  <option>1 to 2 weeks</option><option>2 to 6 weeks</option>
                  <option>1 to 3 months</option><option>3 to 6 months</option>
                  <option>6 or more months (chronic)</option>
                </select>
              </Field>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <button style={btnS} onClick={() => setStep(1)}>← Back</button>
              <button style={{ ...btnP, flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? "not-allowed" : "pointer" }} onClick={run} disabled={loading}>
                {loading ? "⏳  Analyzing..." : "▶  Run pipeline"}
              </button>
            </div>
          </div>
        )}

        {step === 3 && result && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: result.urgency === "Emergent" ? "#fef2f2" : result.urgency === "Urgent" ? "#fffbeb" : "#f0fdf4", border: `1px solid ${result.urgency === "Emergent" ? "#fca5a5" : result.urgency === "Urgent" ? "#fcd34d" : "#86efac"}`, borderRadius: 10, padding: "12px 16px", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 18 }}>{result.urgency === "Emergent" ? "🚨" : result.urgency === "Urgent" ? "⚠️" : "✅"}</span>
                <span style={{ fontWeight: 600, fontSize: 15 }}>{result.urgency === "Emergent" ? "Emergent — immediate attention required" : result.urgency === "Urgent" ? "Urgent — prioritize today" : "Routine visit"}</span>
              </div>
              <button onClick={reset} style={{ fontSize: 13, color: "#6b7280", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>New patient</button>
            </div>

            {result.likely_diagnoses?.length > 0 && <Sec title="Likely diagnoses">{result.likely_diagnoses.map((d, i) => (<div key={i} style={{ background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: 8, padding: "12px 14px", marginBottom: 8 }}><div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginBottom: d.reasoning ? 5 : 0 }}><span style={{ fontWeight: 600, fontSize: 15 }}>{d.name}</span>{d.icd10 && <Chip>{d.icd10}</Chip>}{d.confidence && <Chip color={d.confidence === "High" ? "green" : d.confidence === "Moderate" ? "blue" : "amber"}>{d.confidence}</Chip>}</div>{d.reasoning && <p style={{ fontSize: 13, color: "#6b7280", margin: 0, lineHeight: 1.5 }}>{d.reasoning}</p>}</div>))}</Sec>}
            {result.recommended_procedures?.length > 0 && <Sec title="Recommended procedures">{result.recommended_procedures.map((p, i) => (<div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 8 }}><span style={{ color: "#10b981", flexShrink: 0, marginTop: 2 }}>✓</span><div><span style={{ fontWeight: 500 }}>{p.name}</span>{p.code && <span style={{ fontSize: 12, color: "#9ca3af", marginLeft: 6 }}>({p.code})</span>}{p.rationale && <p style={{ margin: "3px 0 0", fontSize: 13, color: "#6b7280" }}>{p.rationale}</p>}</div></div>))}</Sec>}
            {result.recommended_injections?.filter(Boolean).length > 0 && <Sec title="Injections to consider"><div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{result.recommended_injections.map((inj, i) => <Chip key={i} color="blue">💉 {inj}</Chip>)}</div></Sec>}
            {result.imaging?.recommended && <Sec title="Imaging indicated"><div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: result.imaging.reason ? 6 : 0 }}>{result.imaging.views?.map((v, i) => <Chip key={i} color="blue">🩻 {v}</Chip>)}</div>{result.imaging.reason && <p style={{ margin: 0, fontSize: 13, color: "#6b7280" }}>{result.imaging.reason}</p>}</Sec>}
            {result.dme_orthotics?.filter(Boolean).length > 0 && <Sec title="DME / orthotics"><div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{result.dme_orthotics.map((d, i) => <Chip key={i} color="green">👟 {d}</Chip>)}</div></Sec>}
            {result.flags?.filter(Boolean).length > 0 && <Sec title="Flags and contraindications" accent="#ef4444">{result.flags.map((f, i) => (<div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}><span style={{ color: "#ef4444", flexShrink: 0 }}>⚠</span><span style={{ fontSize: 14 }}>{f}</span></div>))}</Sec>}
            {result.diabetic_notes && <Sec title="Diabetic patient notes"><p style={{ margin: 0, fontSize: 14, color: "#374151", lineHeight: 1.6 }}>{result.diabetic_notes}</p></Sec>}
            {result.follow_up && <Sec title="Follow-up plan"><p style={{ margin: 0, fontSize: 14, color: "#374151", lineHeight: 1.6 }}>{result.follow_up}</p></Sec>}
            {result.notes && <Sec title="Clinical notes" last><p style={{ margin: 0, fontSize: 14, color: "#6b7280", lineHeight: 1.6 }}>{result.notes}</p></Sec>}
            <p style={{ textAlign: "center", fontSize: 11, color: "#9ca3af", marginTop: 16 }}>Clinical decision support only — not a substitute for professional clinical judgment.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const card = { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "24px" };
const cardTitle = { margin: "0 0 20px", fontSize: 17, fontWeight: 600, color: "#111" };
const grid2 = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 };
const inp = { width: "100%", padding: "9px 11px", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 14, boxSizing: "border-box", background: "#fafafa", fontFamily: "inherit" };
const ta = { ...inp, minHeight: 72, resize: "vertical" };
const btnP = { display: "block", width: "100%", padding: "12px", background: "#111", color: "#fff", border: "none", borderRadius: 9, fontSize: 15, fontWeight: 500, cursor: "pointer", marginTop: 20 };
const btnS = { padding: "12px 20px", background: "#fff", color: "#374151", border: "1px solid #e5e7eb", borderRadius: 9, fontSize: 15, cursor: "pointer", marginTop: 20 };

function Field({ label, children, last }) {
  return <div style={{ marginBottom: last ? 0 : 14 }}><label style={{ display: "block", fontSize: 13, color: "#6b7280", marginBottom: 4 }}>{label}</label>{children}</div>;
}
function Toggle({ label, checked, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, cursor: "pointer" }} onClick={() => onChange(!checked)}>
      <div style={{ width: 38, height: 21, borderRadius: 21, background: checked ? "#10b981" : "#d1d5db", position: "relative", flexShrink: 0, transition: "background 0.2s" }}>
        <div style={{ position: "absolute", width: 15, height: 15, top: 3, left: checked ? 20 : 3, background: "#fff", borderRadius: "50%", transition: "left 0.18s" }} />
      </div>
      <span style={{ color: checked ? "#111" : "#6b7280" }}>{label}</span>
    </div>
  );
}
const chipColors = { default: { bg: "#f3f4f6", text: "#374151" }, green: { bg: "#dcfce7", text: "#166534" }, blue: { bg: "#dbeafe", text: "#1e40af" }, amber: { bg: "#fef3c7", text: "#92400e" } };
function Chip({ children, color = "default" }) {
  const c = chipColors[color] || chipColors.default;
  return <span style={{ display: "inline-block", fontSize: 12, fontWeight: 500, padding: "3px 9px", borderRadius: 6, background: c.bg, color: c.text }}>{children}</span>;
}
function Sec({ title, children, last, accent }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: "16px 18px", marginBottom: last ? 0 : 10 }}>
      <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", color: accent || "#6b7280" }}>{title}</p>
      {children}
    </div>
  );
}
