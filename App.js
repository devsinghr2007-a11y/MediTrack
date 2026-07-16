import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import {
  Heart, Activity, Droplets, Thermometer, Wind, Moon, Footprints, Flame,
  Pill, Watch, AlertTriangle, Phone, MapPin, Plus, ChevronLeft, Search,
  User, Users, Bell, Sun, X, Check, Clock, FileText, Stethoscope,
  Siren, ShieldCheck, TrendingUp, UtensilsCrossed, Bluetooth, ChevronRight, Pencil,
} from "lucide-react";

/* ---------------------------------- THEME ---------------------------------- */

const THEME = {
  light: {
    bg: "#F6F7F5", surface: "#FFFFFF", surfaceAlt: "#EEF2F0", border: "#E1E6E4",
    ink: "#12211F", inkSoft: "#5B6866", navy: "#123B54", navySoft: "#E7EEF2",
    green: "#3E8E7E", greenSoft: "#E3F0EC", coral: "#D8564A", coralSoft: "#FBE9E7",
    amber: "#C68A2E", amberSoft: "#FBF0DE", shadow: "0 1px 2px rgba(18,33,31,0.06), 0 1px 8px rgba(18,33,31,0.04)",
  },
  dark: {
    bg: "#0C1A1E", surface: "#132126", surfaceAlt: "#1A2C31", border: "#243A40",
    ink: "#E7EEEC", inkSoft: "#93A6A3", navy: "#5B9BD5", navySoft: "#182C36",
    green: "#4FB3A0", greenSoft: "#17302B", coral: "#FF8479", coralSoft: "#33191A",
    amber: "#E3AE5C", amberSoft: "#2E2412", shadow: "0 1px 2px rgba(0,0,0,0.3), 0 1px 8px rgba(0,0,0,0.25)",
  },
};

const FONT_HEAD = "'Space Grotesk', system-ui, sans-serif";
const FONT_BODY = "'Inter', system-ui, sans-serif";
const FONT_MONO = "'IBM Plex Mono', monospace";

/* ---------------------------------- FONTS ---------------------------------- */

function FontLoader() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
      * { box-sizing: border-box; }
      ::-webkit-scrollbar { width: 6px; height: 6px; }
      ::-webkit-scrollbar-thumb { background: rgba(120,140,138,0.35); border-radius: 4px; }
      @keyframes dash { to { stroke-dashoffset: -400; } }
      @keyframes pop { 0% { transform: scale(0.9); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
      @keyframes pulseRing { 0% { box-shadow: 0 0 0 0 rgba(216,86,74,0.45); } 100% { box-shadow: 0 0 0 10px rgba(216,86,74,0); } }
      @media (prefers-reduced-motion: reduce) {
        .ekg-path, .pop-in { animation: none !important; }
      }
    `}</style>
  );
}

/* ------------------------------ SIGNATURE ECG ------------------------------ */

function EkgRibbon({ color, height = 30, animate = true }) {
  const w = 400;
  const path = "M0,15 L40,15 L52,15 L60,2 L68,28 L76,15 L90,15 L400,15";
  return (
    <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} preserveAspectRatio="none" style={{ display: "block" }}>
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animate ? "ekg-path" : ""}
        style={animate ? { strokeDasharray: "6 10", animation: "dash 3.2s linear infinite" } : {}}
        opacity="0.85"
      />
    </svg>
  );
}

/* ------------------------------- MOCK DATA ---------------------------------- */

const DOCTORS = ["Dr. Anjali Rao", "Dr. Marcus Webb", "Dr. Priya Nair", "Dr. Samuel Ortiz"];
const CAREGIVERS = ["Nina Fernandes", "Thomas Reid", "Deepa Krishnan", "Alan Cho"];

function seedVitals(base) {
  return {
    heartRate: base.hr, bpSys: base.sys, bpDia: base.dia, spo2: base.spo2,
    temp: base.temp, resp: base.resp, glucose: base.glucose,
    sleepHours: base.sleep, steps: base.steps, calories: base.cal,
  };
}

function genHistory(base, points = 24) {
  const out = [];
  for (let i = points; i >= 0; i--) {
    out.push({
      t: i === 0 ? "now" : `-${i}h`,
      hr: Math.round(base.hr + (Math.random() * 10 - 5)),
      spo2: Math.round(Math.min(100, base.spo2 + (Math.random() * 2 - 1))),
      sys: Math.round(base.sys + (Math.random() * 8 - 4)),
      dia: Math.round(base.dia + (Math.random() * 6 - 3)),
      temp: +(base.temp + (Math.random() * 0.6 - 0.3)).toFixed(1),
    });
  }
  return out;
}

const RAW_PATIENTS = [
  {
    id: "P-1001", name: "Margaret Sullivan", age: 78, gender: "Female", dob: "1948-03-14",
    bloodGroup: "O+", height: 162, weight: 61, contact: "+1 555-0110",
    emergencyContact: "+1 555-0199 (Daughter)", address: "12 Willow Ct, Springfield",
    conditions: ["Hypertension", "Type 2 Diabetes"], allergies: ["Penicillin"],
    doctor: DOCTORS[0], caregiver: CAREGIVERS[0], admissionDate: "2025-11-02",
    status: "critical", activity: "low",
    base: { hr: 92, sys: 148, dia: 94, spo2: 94, temp: 37.6, resp: 20, glucose: 168, sleep: 5.4, steps: 1120, cal: 980 },
  },
  {
    id: "P-1002", name: "Harold Jenkins", age: 82, gender: "Male", dob: "1944-07-22",
    bloodGroup: "A-", height: 175, weight: 74, contact: "+1 555-0121",
    emergencyContact: "+1 555-0188 (Son)", address: "44 Birchgate Rd, Springfield",
    conditions: ["Coronary Artery Disease"], allergies: ["None known"],
    doctor: DOCTORS[1], caregiver: CAREGIVERS[1], admissionDate: "2025-09-18",
    status: "active", activity: "moderate",
    base: { hr: 74, sys: 128, dia: 82, spo2: 97, temp: 36.9, resp: 16, glucose: 104, sleep: 6.8, steps: 2840, cal: 1620 },
  },
  {
    id: "P-1003", name: "Eleanor Ruiz", age: 69, gender: "Female", dob: "1957-01-09",
    bloodGroup: "B+", height: 158, weight: 58, contact: "+1 555-0133",
    emergencyContact: "+1 555-0177 (Husband)", address: "7 Meadowbrook Ln, Springfield",
    conditions: ["Osteoarthritis"], allergies: ["Sulfa drugs"],
    doctor: DOCTORS[2], caregiver: CAREGIVERS[2], admissionDate: "2026-01-05",
    status: "active", activity: "high",
    base: { hr: 68, sys: 118, dia: 76, spo2: 98, temp: 36.7, resp: 15, glucose: 92, sleep: 7.4, steps: 4210, cal: 1810 },
  },
  {
    id: "P-1004", name: "Walter Kim", age: 85, gender: "Male", dob: "1941-05-30",
    bloodGroup: "AB+", height: 168, weight: 66, contact: "+1 555-0144",
    emergencyContact: "+1 555-0166 (Daughter)", address: "9 Fairview Ave, Springfield",
    conditions: ["Chronic Kidney Disease", "Hypertension"], allergies: ["Latex"],
    doctor: DOCTORS[3], caregiver: CAREGIVERS[3], admissionDate: "2025-12-11",
    status: "active", activity: "low",
    base: { hr: 80, sys: 136, dia: 88, spo2: 96, temp: 37.1, resp: 18, glucose: 112, sleep: 6.1, steps: 1580, cal: 1140 },
  },
  {
    id: "P-1005", name: "Doris Whitfield", age: 74, gender: "Female", dob: "1952-09-02",
    bloodGroup: "O-", height: 160, weight: 64, contact: "+1 555-0155",
    emergencyContact: "+1 555-0122 (Son)", address: "23 Hollow Creek Dr, Springfield",
    conditions: ["Atrial Fibrillation"], allergies: ["None known"],
    doctor: DOCTORS[0], caregiver: CAREGIVERS[2], admissionDate: "2026-02-20",
    status: "active", activity: "moderate",
    base: { hr: 88, sys: 122, dia: 80, spo2: 96, temp: 36.8, resp: 17, glucose: 98, sleep: 6.5, steps: 2260, cal: 1490 },
  },
];

const THRESHOLDS = {
  heartRate: { low: 50, high: 120 },
  spo2: { low: 90, high: 101 },
  bpSys: { low: 90, high: 160 },
  bpDia: { low: 50, high: 100 },
  temp: { low: 35.5, high: 38.5 },
};

const NEARBY_HOSPITALS = [
  { name: "Springfield General Hospital", distance: "1.2 mi", phone: "+1 555-0900" },
  { name: "St. Mary's Medical Center", distance: "2.4 mi", phone: "+1 555-0911" },
  { name: "Riverside Care Clinic", distance: "3.1 mi", phone: "+1 555-0922" },
];
const AMBULANCE_SERVICES = [
  { name: "RapidAid Ambulance", eta: "6 min", phone: "+1 555-0700" },
  { name: "Springfield EMS", eta: "9 min", phone: "+1 555-0711" },
];

function buildPatients() {
  return RAW_PATIENTS.map((p) => ({
    ...p,
    vitals: seedVitals(p.base),
    history: genHistory(p.base),
    hydration: { goalMl: Math.round(p.weight * 33), currentMl: Math.round(p.weight * 33 * (0.3 + Math.random() * 0.4)) },
    medications: [
      { id: p.id + "-m1", name: "Metformin", dose: "500mg", freq: "Twice daily", time: "8:00 AM, 8:00 PM", start: "2025-11-02", end: "—", taken: [true, false] },
      { id: p.id + "-m2", name: "Lisinopril", dose: "10mg", freq: "Once daily", time: "9:00 AM", start: "2025-11-02", end: "—", taken: [true] },
    ],
    records: {
      history: "Long-standing management of chronic conditions with regular monitoring.",
      diagnoses: p.conditions,
      labs: [{ name: "HbA1c", value: "6.8%", date: "2026-06-20" }, { name: "Lipid Panel", value: "Normal", date: "2026-06-20" }],
      prescriptions: ["Metformin 500mg BID", "Lisinopril 10mg OD"],
      notes: ["Patient reports mild fatigue in mornings.", "Advised increased hydration and light mobility exercise."],
      visits: [{ date: "2026-06-20", reason: "Routine checkup", doctor: p.doctor }],
      vaccinations: [{ name: "Influenza", date: "2025-10-12" }, { name: "COVID-19 Booster", date: "2025-11-30" }],
    },
    emergencyLog: [],
  }));
}

/* --------------------------------- HELPERS ---------------------------------- */

function bmi(weightKg, heightCm) {
  const h = heightCm / 100;
  return +(weightKg / (h * h)).toFixed(1);
}

function bmiLabel(v) {
  if (v < 18.5) return "Underweight";
  if (v < 25) return "Normal";
  if (v < 30) return "Overweight";
  return "Obese";
}

function generateDietPlan(patient) {
  const b = bmi(patient.weight, patient.height);
  const conditions = patient.conditions.map((c) => c.toLowerCase());
  const hasDiabetes = conditions.some((c) => c.includes("diabetes"));
  const hasHypertension = conditions.some((c) => c.includes("hypertension"));
  const hasKidney = conditions.some((c) => c.includes("kidney"));
  const hasHeart = conditions.some((c) => c.includes("coronary") || c.includes("fibrillation") || c.includes("heart"));

  let calories = patient.gender === "Male" ? 2100 : 1800;
  if (patient.age > 75) calories -= 150;
  if (patient.activity === "low") calories -= 150;
  if (patient.activity === "high") calories += 200;
  if (b >= 30) calories -= 150;

  const protein = Math.round((calories * (hasKidney ? 0.14 : 0.2)) / 4);
  const carbs = Math.round((calories * (hasDiabetes ? 0.4 : 0.5)) / 4);
  const fat = Math.round((calories * 0.28) / 9);

  const avoid = [];
  const recommend = [];
  if (hasDiabetes) { avoid.push("Refined sugar", "White bread", "Sugary drinks"); recommend.push("Steel-cut oats", "Leafy greens", "Lentils"); }
  if (hasHypertension) { avoid.push("High-sodium processed foods", "Pickles", "Canned soups"); recommend.push("Bananas", "Beetroot", "Low-fat yogurt"); }
  if (hasKidney) { avoid.push("High-potassium fruits (oranges, bananas)", "Dairy in excess", "Processed meats"); recommend.push("Cauliflower", "Apples", "Egg whites"); }
  if (hasHeart) { avoid.push("Fried foods", "Red meat", "Trans fats"); recommend.push("Oily fish (omega-3)", "Walnuts", "Olive oil"); }
  if (avoid.length === 0) { avoid.push("Excess sugar", "Fried snacks"); recommend.push("Whole grains", "Seasonal vegetables", "Nuts"); }

  return {
    calories, protein, carbs, fat, bmi: b, bmiLabel: bmiLabel(b),
    breakfast: hasDiabetes ? "Steel-cut oats with berries and flaxseed" : "Vegetable upma with a boiled egg",
    lunch: hasHypertension ? "Grilled fish, quinoa, steamed greens (low-sodium)" : "Brown rice, dal, mixed vegetable curry",
    dinner: hasKidney ? "Cauliflower soup with egg-white omelette" : "Grilled chicken or paneer with sautéed vegetables",
    snacks: "Handful of walnuts or a small bowl of low-fat yogurt",
    avoid: [...new Set(avoid)].slice(0, 4),
    recommend: [...new Set(recommend)].slice(0, 4),
  };
}

function checkThresholds(v) {
  const alerts = [];
  if (v.heartRate < THRESHOLDS.heartRate.low || v.heartRate > THRESHOLDS.heartRate.high)
    alerts.push({ label: "Heart Rate", value: `${v.heartRate} bpm` });
  if (v.spo2 < THRESHOLDS.spo2.low) alerts.push({ label: "SpO₂", value: `${v.spo2}%` });
  if (v.bpSys > THRESHOLDS.bpSys.high || v.bpSys < THRESHOLDS.bpSys.low)
    alerts.push({ label: "Blood Pressure (Sys)", value: `${v.bpSys} mmHg` });
  if (v.temp > THRESHOLDS.temp.high || v.temp < THRESHOLDS.temp.low)
    alerts.push({ label: "Body Temperature", value: `${v.temp}°C` });
  return alerts;
}

function jitterVitals(v, driftToAlert = false) {
  const nv = { ...v };
  nv.heartRate = Math.round(v.heartRate + (Math.random() * 6 - 3));
  nv.spo2 = Math.min(100, Math.round(v.spo2 + (Math.random() * 2 - 1)));
  nv.bpSys = Math.round(v.bpSys + (Math.random() * 6 - 3));
  nv.bpDia = Math.round(v.bpDia + (Math.random() * 4 - 2));
  nv.temp = +(v.temp + (Math.random() * 0.3 - 0.15)).toFixed(1);
  nv.resp = Math.max(10, Math.round(v.resp + (Math.random() * 2 - 1)));
  nv.steps = v.steps + Math.round(Math.random() * 20);
  nv.calories = v.calories + Math.round(Math.random() * 8);
  if (driftToAlert) {
    nv.spo2 = 86 + Math.round(Math.random() * 2);
    nv.heartRate = 128 + Math.round(Math.random() * 10);
  }
  return nv;
}

/* --------------------------------- UI ATOMS --------------------------------- */

function Card({ children, style, t, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: t.surface, border: `1px solid ${t.border}`, borderRadius: 16,
        padding: 16, boxShadow: t.shadow, cursor: onClick ? "pointer" : "default", ...style,
      }}
    >
      {children}
    </div>
  );
}

function Pill_({ children, bg, color }) {
  return (
    <span style={{
      background: bg, color, fontSize: 11, fontWeight: 600, padding: "3px 9px",
      borderRadius: 999, fontFamily: FONT_BODY, letterSpacing: 0.2, whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

function StatTile({ icon: Icon, label, value, unit, color, bg, t }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 4px" }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={17} color={color} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 10, color: t.inkSoft, fontFamily: FONT_BODY, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 600, color: t.ink }}>
          {value}<span style={{ fontSize: 11, color: t.inkSoft, marginLeft: 3 }}>{unit}</span>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children, t }) {
  return <div style={{ fontFamily: FONT_HEAD, fontSize: 13, fontWeight: 700, color: t.ink, marginBottom: 10, letterSpacing: 0.2 }}>{children}</div>;
}

/* --------------------------------- SOS OVERLAY -------------------------------- */

function SOSOverlay({ patient, alerts, t, onDismiss }) {
  if (!patient) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(10,15,14,0.72)", zIndex: 100,
      display: "flex", alignItems: "flex-end", justifyContent: "center",
    }}>
      <div className="pop-in" style={{
        animation: "pop 0.25s ease-out", width: "100%", maxWidth: 480, background: t.surface,
        borderRadius: "20px 20px 0 0", padding: 20, maxHeight: "88vh", overflowY: "auto",
        boxShadow: "0 -8px 30px rgba(0,0,0,0.35)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12, background: t.coralSoft,
            display: "flex", alignItems: "center", justifyContent: "center",
            animation: "pulseRing 1.4s infinite",
          }}>
            <Siren size={22} color={t.coral} />
          </div>
          <div>
            <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 18, color: t.coral }}>SOS — Emergency Alert</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: t.inkSoft }}>{patient.name} · {patient.id}</div>
          </div>
        </div>

        <div style={{ marginTop: 14, background: t.coralSoft, borderRadius: 12, padding: 12 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 12, color: t.coral, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>
            Abnormal vitals detected
          </div>
          {alerts.map((a, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_MONO, fontSize: 13, color: t.ink, padding: "3px 0" }}>
              <span>{a.label}</span><span style={{ fontWeight: 700 }}>{a.value}</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16 }}>
          <SectionLabel t={t}>Emergency contacts</SectionLabel>
          <Card t={t} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 13, color: t.ink }}>Primary contact</div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: t.inkSoft }}>{patient.emergencyContact}</div>
            </div>
            <Phone size={18} color={t.green} />
          </Card>
          <div style={{ height: 8 }} />
          <Card t={t} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 13, color: t.ink }}>Assigned doctor · {patient.doctor}</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 11, color: t.inkSoft }}>Notified automatically</div>
            </div>
            <ShieldCheck size={18} color={t.green} />
          </Card>
        </div>

        <div style={{ marginTop: 16 }}>
          <SectionLabel t={t}>Nearest hospitals</SectionLabel>
          {NEARBY_HOSPITALS.map((h, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 2px", borderBottom: i < NEARBY_HOSPITALS.length - 1 ? `1px solid ${t.border}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <MapPin size={15} color={t.navy} />
                <span style={{ fontFamily: FONT_BODY, fontSize: 13, color: t.ink }}>{h.name}</span>
              </div>
              <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: t.inkSoft }}>{h.distance}</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16 }}>
          <SectionLabel t={t}>Ambulance services</SectionLabel>
          {AMBULANCE_SERVICES.map((a, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 2px" }}>
              <span style={{ fontFamily: FONT_BODY, fontSize: 13, color: t.ink }}>{a.name}</span>
              <Pill_ bg={t.greenSoft} color={t.green}>ETA {a.eta}</Pill_>
            </div>
          ))}
        </div>

        <button onClick={onDismiss} style={{
          width: "100%", marginTop: 20, padding: "13px 0", borderRadius: 12, border: "none",
          background: t.navy, color: "#fff", fontFamily: FONT_BODY, fontWeight: 700, fontSize: 14,
          cursor: "pointer",
        }}>
          Acknowledge & log event
        </button>
      </div>
    </div>
  );
}

/* -------------------------------- DASHBOARD ---------------------------------- */

function Dashboard({ patients, t, onOpenPatient, dark, setDark }) {
  const critical = patients.filter((p) => p.status === "critical").length;
  const active = patients.filter((p) => p.status === "active" || p.status === "critical").length;
  const recent = [...patients].sort((a, b) => (a.admissionDate < b.admissionDate ? 1 : -1)).slice(0, 3);

  return (
    <div style={{ padding: "18px 16px 90px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: t.inkSoft, fontWeight: 500 }}>Good morning</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 22, fontWeight: 700, color: t.ink }}>MediTrack</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setDark(!dark)} style={iconBtn(t)}>
            {dark ? <Sun size={17} color={t.ink} /> : <Moon size={17} color={t.ink} />}
          </button>
          <button style={iconBtn(t)}><Bell size={17} color={t.ink} /></button>
        </div>
      </div>
      <div style={{ marginTop: 10, opacity: 0.9 }}><EkgRibbon color={t.green} /></div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
        <Card t={t}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Users size={16} color={t.navy} />
            <span style={{ fontFamily: FONT_BODY, fontSize: 11, color: t.inkSoft, fontWeight: 600 }}>REGISTERED</span>
          </div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 26, fontWeight: 700, color: t.ink, marginTop: 4 }}>{patients.length}</div>
        </Card>
        <Card t={t}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Activity size={16} color={t.green} />
            <span style={{ fontFamily: FONT_BODY, fontSize: 11, color: t.inkSoft, fontWeight: 600 }}>ACTIVE</span>
          </div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 26, fontWeight: 700, color: t.ink, marginTop: 4 }}>{active}</div>
        </Card>
        <Card t={t} style={{ background: critical ? t.coralSoft : t.surface }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={16} color={t.coral} />
            <span style={{ fontFamily: FONT_BODY, fontSize: 11, color: t.inkSoft, fontWeight: 600 }}>CRITICAL</span>
          </div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 26, fontWeight: 700, color: t.coral, marginTop: 4 }}>{critical}</div>
        </Card>
        <Card t={t}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Clock size={16} color={t.amber} />
            <span style={{ fontFamily: FONT_BODY, fontSize: 11, color: t.inkSoft, fontWeight: 600 }}>RECENT</span>
          </div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 26, fontWeight: 700, color: t.ink, marginTop: 4 }}>{recent.length}</div>
        </Card>
      </div>

      <div style={{ marginTop: 22 }}>
        <SectionLabel t={t}>Recently added</SectionLabel>
        {recent.map((p) => (
          <div key={p.id} style={{ marginBottom: 8 }}>
            <PatientRow p={p} t={t} onClick={() => onOpenPatient(p.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}

function iconBtn(t) {
  return {
    width: 34, height: 34, borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface,
    display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
  };
}

function Avatar({ name, size = 40, t }) {
  const initials = name.split(" ").map((n) => n[0]).slice(0, 2).join("");
  return (
    <div style={{
      width: size, height: size, borderRadius: size / 2, background: t.navySoft, color: t.navy,
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD,
      fontWeight: 700, fontSize: size * 0.36, flexShrink: 0,
    }}>{initials}</div>
  );
}

function PatientRow({ p, t, onClick }) {
  return (
    <Card t={t} onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Avatar name={p.name} t={t} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 14, color: t.ink }}>{p.name}</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 11, color: t.inkSoft }}>{p.id} · {p.age}y · {p.gender}</div>
      </div>
      {p.status === "critical" ? (
        <Pill_ bg={t.coralSoft} color={t.coral}>Critical</Pill_>
      ) : (
        <Pill_ bg={t.greenSoft} color={t.green}>Active</Pill_>
      )}
      <ChevronRight size={16} color={t.inkSoft} />
    </Card>
  );
}

/* --------------------------------- PATIENTS LIST ------------------------------ */

function PatientsList({ patients, t, onOpenPatient, onAddPatient }) {
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const filtered = patients.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div style={{ padding: "18px 16px 90px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 20, fontWeight: 700, color: t.ink }}>Patients</div>
        <button onClick={() => setShowAdd(true)} style={{ ...iconBtn(t), width: 34, background: t.navy, border: "none" }}>
          <Plus size={18} color="#fff" />
        </button>
      </div>
      <div style={{ marginTop: 12, position: "relative" }}>
        <Search size={16} color={t.inkSoft} style={{ position: "absolute", left: 12, top: 12 }} />
        <input
          value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patients"
          style={{
            width: "100%", padding: "10px 12px 10px 34px", borderRadius: 12, border: `1px solid ${t.border}`,
            background: t.surface, color: t.ink, fontFamily: FONT_BODY, fontSize: 13, outline: "none",
          }}
        />
      </div>
      <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map((p) => <PatientRow key={p.id} p={p} t={t} onClick={() => onOpenPatient(p.id)} />)}
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: 30, color: t.inkSoft, fontFamily: FONT_BODY, fontSize: 13 }}>
            No patients match "{query}".
          </div>
        )}
      </div>
      {showAdd && <AddPatientModal t={t} onClose={() => setShowAdd(false)} onSave={(p) => { onAddPatient(p); setShowAdd(false); }} />}
    </div>
  );
}

function AddPatientModal({ t, onClose, onSave }) {
  const [form, setForm] = useState({
    name: "", age: "", gender: "Female", dob: "", bloodGroup: "O+", height: "", weight: "",
    contact: "", emergencyContact: "", address: "", conditions: "", allergies: "",
    doctor: DOCTORS[0], caregiver: CAREGIVERS[0],
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const canSave = form.name && form.age && form.height && form.weight;

  const field = (label, key, type = "text", placeholder = "") => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 600, color: t.inkSoft, marginBottom: 4 }}>{label}</div>
      <input
        type={type} value={form[key]} placeholder={placeholder}
        onChange={(e) => set(key, e.target.value)}
        style={{ width: "100%", padding: "9px 11px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surfaceAlt, color: t.ink, fontFamily: FONT_BODY, fontSize: 13, outline: "none" }}
      />
    </div>
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,15,14,0.6)", zIndex: 90, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div className="pop-in" style={{ animation: "pop 0.2s ease-out", width: "100%", maxWidth: 480, background: t.surface, borderRadius: "20px 20px 0 0", padding: 20, maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 17, color: t.ink }}>Register patient</div>
          <button onClick={onClose} style={iconBtn(t)}><X size={16} color={t.ink} /></button>
        </div>
        {field("Full name", "name", "text", "e.g. Grace Thompson")}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Age", "age", "number")}
          {field("Blood group", "bloodGroup")}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Height (cm)", "height", "number")}
          {field("Weight (kg)", "weight", "number")}
        </div>
        {field("Contact number", "contact", "text", "+1 555-0100")}
        {field("Emergency contact", "emergencyContact", "text", "+1 555-0100 (relation)")}
        {field("Address", "address")}
        {field("Medical conditions", "conditions", "text", "comma separated")}
        {field("Allergies", "allergies", "text", "comma separated")}
        <button
          disabled={!canSave}
          onClick={() => {
            const p = {
              ...RAW_PATIENTS[0],
              id: "P-" + Math.floor(1000 + Math.random() * 9000),
              name: form.name, age: +form.age || 70, gender: form.gender, dob: form.dob || "—",
              bloodGroup: form.bloodGroup, height: +form.height || 160, weight: +form.weight || 60,
              contact: form.contact, emergencyContact: form.emergencyContact, address: form.address,
              conditions: form.conditions ? form.conditions.split(",").map((s) => s.trim()) : ["None recorded"],
              allergies: form.allergies ? form.allergies.split(",").map((s) => s.trim()) : ["None known"],
              doctor: form.doctor, caregiver: form.caregiver, admissionDate: new Date().toISOString().slice(0, 10),
              status: "active", activity: "moderate",
              base: { hr: 74, sys: 120, dia: 78, spo2: 97, temp: 36.8, resp: 16, glucose: 96, sleep: 7, steps: 2000, cal: 1500 },
            };
            onSave(p);
          }}
          style={{
            width: "100%", marginTop: 8, padding: "12px 0", borderRadius: 12, border: "none",
            background: canSave ? t.navy : t.border, color: "#fff", fontFamily: FONT_BODY, fontWeight: 700,
            fontSize: 14, cursor: canSave ? "pointer" : "not-allowed",
          }}
        >
          Add to dashboard
        </button>
      </div>
    </div>
  );
}

/* -------------------------------- PATIENT PROFILE ----------------------------- */

const PROFILE_TABS = ["Overview", "Vitals", "Diet", "Hydration", "Medications", "Records"];

function EditPatientModal({ patient, t, onClose, onSave }) {
  const [form, setForm] = useState({
    name: patient.name, age: patient.age, gender: patient.gender, dob: patient.dob,
    bloodGroup: patient.bloodGroup, height: patient.height, weight: patient.weight,
    contact: patient.contact, emergencyContact: patient.emergencyContact, address: patient.address,
    conditions: patient.conditions.join(", "), allergies: patient.allergies.join(", "),
    doctor: patient.doctor, caregiver: patient.caregiver,
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const field = (label, key, type = "text") => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 600, color: t.inkSoft, marginBottom: 4 }}>{label}</div>
      <input
        type={type} value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        style={{ width: "100%", padding: "9px 11px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surfaceAlt, color: t.ink, fontFamily: FONT_BODY, fontSize: 13, outline: "none" }}
      />
    </div>
  );

  const selectField = (label, key, options) => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 600, color: t.inkSoft, marginBottom: 4 }}>{label}</div>
      <select value={form[key]} onChange={(e) => set(key, e.target.value)} style={{ width: "100%", padding: "9px 11px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surfaceAlt, color: t.ink, fontFamily: FONT_BODY, fontSize: 13, outline: "none" }}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,15,14,0.6)", zIndex: 90, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div className="pop-in" style={{ animation: "pop 0.2s ease-out", width: "100%", maxWidth: 480, background: t.surface, borderRadius: "20px 20px 0 0", padding: 20, maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 17, color: t.ink }}>Edit patient details</div>
          <button onClick={onClose} style={iconBtn(t)}><X size={16} color={t.ink} /></button>
        </div>
        {field("Full name", "name")}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Age", "age", "number")}
          {selectField("Gender", "gender", ["Female", "Male", "Other"])}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Date of birth", "dob", "date")}
          {field("Blood group", "bloodGroup")}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Height (cm)", "height", "number")}
          {field("Weight (kg)", "weight", "number")}
        </div>
        {field("Contact number", "contact")}
        {field("Emergency contact", "emergencyContact")}
        {field("Address", "address")}
        {field("Medical conditions", "conditions")}
        {field("Allergies", "allergies")}
        {field("Assigned doctor", "doctor")}
        {field("Caregiver name", "caregiver")}
        <button
          onClick={() => onSave({
            ...form, age: +form.age || patient.age, height: +form.height || patient.height, weight: +form.weight || patient.weight,
            conditions: form.conditions.split(",").map((s) => s.trim()).filter(Boolean),
            allergies: form.allergies.split(",").map((s) => s.trim()).filter(Boolean),
          })}
          style={{
            width: "100%", marginTop: 8, padding: "12px 0", borderRadius: 12, border: "none",
            background: t.navy, color: "#fff", fontFamily: FONT_BODY, fontWeight: 700, fontSize: 14, cursor: "pointer",
          }}
        >
          Save changes
        </button>
      </div>
    </div>
  );
}

function PatientProfile({ patient, t, onBack, onUpdatePatient }) {
  const [tab, setTab] = useState("Overview");
  const [showEdit, setShowEdit] = useState(false);

  return (
    <div style={{ paddingBottom: 90 }}>
      <div style={{ padding: "18px 16px 8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <button onClick={onBack} style={iconBtn(t)}>
            <ChevronLeft size={17} color={t.ink} />
          </button>
          <button onClick={() => setShowEdit(true)} style={{ ...iconBtn(t), display: "flex", gap: 6, width: "auto", padding: "0 12px" }}>
            <Pencil size={14} color={t.navy} />
            <span style={{ fontFamily: FONT_BODY, fontSize: 12, fontWeight: 600, color: t.navy }}>Edit details</span>
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Avatar name={patient.name} size={52} t={t} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 18, color: t.ink }}>{patient.name}</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: t.inkSoft }}>{patient.id} · {patient.age}y {patient.gender} · {patient.bloodGroup}</div>
          </div>
          {patient.status === "critical" ? <Pill_ bg={t.coralSoft} color={t.coral}>Critical</Pill_> : <Pill_ bg={t.greenSoft} color={t.green}>Active</Pill_>}
        </div>
        <div style={{ marginTop: 10 }}><EkgRibbon color={patient.status === "critical" ? t.coral : t.green} height={22} /></div>
      </div>

      {showEdit && (
        <EditPatientModal
          patient={patient} t={t} onClose={() => setShowEdit(false)}
          onSave={(updates) => { onUpdatePatient(patient.id, (p) => ({ ...p, ...updates })); setShowEdit(false); }}
        />
      )}

      <div style={{ display: "flex", gap: 6, padding: "4px 16px 12px", overflowX: "auto" }}>
        {PROFILE_TABS.map((tb) => (
          <button key={tb} onClick={() => setTab(tb)} style={{
            padding: "7px 13px", borderRadius: 999, border: `1px solid ${tab === tb ? "transparent" : t.border}`,
            background: tab === tb ? t.navy : t.surface, color: tab === tb ? "#fff" : t.ink,
            fontFamily: FONT_BODY, fontWeight: 600, fontSize: 12.5, whiteSpace: "nowrap", cursor: "pointer",
          }}>{tb}</button>
        ))}
      </div>

      <div style={{ padding: "0 16px" }}>
        {tab === "Overview" && <OverviewTab patient={patient} t={t} />}
        {tab === "Vitals" && <VitalsTab patient={patient} t={t} />}
        {tab === "Diet" && <DietTab patient={patient} t={t} />}
        {tab === "Hydration" && <HydrationTab patient={patient} t={t} onUpdatePatient={onUpdatePatient} />}
        {tab === "Medications" && <MedicationsTab patient={patient} t={t} onUpdatePatient={onUpdatePatient} />}
        {tab === "Records" && <RecordsTab patient={patient} t={t} onUpdatePatient={onUpdatePatient} />}
      </div>
    </div>
  );
}

function OverviewTab({ patient, t }) {
  const v = patient.vitals;
  return (
    <div>
      <Card t={t}>
        <SectionLabel t={t}>Live vitals</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
          <StatTile icon={Heart} label="Heart rate" value={v.heartRate} unit="bpm" color={t.coral} bg={t.coralSoft} t={t} />
          <StatTile icon={Activity} label="Blood pressure" value={`${v.bpSys}/${v.bpDia}`} unit="mmHg" color={t.navy} bg={t.navySoft} t={t} />
          <StatTile icon={Droplets} label="SpO₂" value={v.spo2} unit="%" color={t.green} bg={t.greenSoft} t={t} />
          <StatTile icon={Thermometer} label="Temp" value={v.temp} unit="°C" color={t.amber} bg={t.amberSoft} t={t} />
        </div>
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Patient details</SectionLabel>
        <DetailRow t={t} label="Date of birth" value={patient.dob} />
        <DetailRow t={t} label="Height / Weight" value={`${patient.height} cm · ${patient.weight} kg`} />
        <DetailRow t={t} label="Contact" value={patient.contact} />
        <DetailRow t={t} label="Emergency contact" value={patient.emergencyContact} />
        <DetailRow t={t} label="Address" value={patient.address} />
        <DetailRow t={t} label="Assigned doctor" value={patient.doctor} />
        <DetailRow t={t} label="Caregiver" value={patient.caregiver} />
        <DetailRow t={t} label="Admission date" value={patient.admissionDate} />
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Conditions & allergies</SectionLabel>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
          {patient.conditions.map((c, i) => <Pill_ key={i} bg={t.navySoft} color={t.navy}>{c}</Pill_>)}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {patient.allergies.map((a, i) => <Pill_ key={i} bg={t.coralSoft} color={t.coral}>{a}</Pill_>)}
        </div>
      </Card>
    </div>
  );
}

function DetailRow({ t, label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${t.border}` }}>
      <span style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: t.inkSoft }}>{label}</span>
      <span style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: t.ink, fontWeight: 600, textAlign: "right" }}>{value}</span>
    </div>
  );
}

function VitalsTab({ patient, t }) {
  const v = patient.vitals;
  return (
    <div>
      <Card t={t}>
        <SectionLabel t={t}>Heart rate trend</SectionLabel>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={patient.history}>
            <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
            <XAxis dataKey="t" tick={{ fontSize: 9, fill: t.inkSoft }} interval={4} />
            <YAxis tick={{ fontSize: 9, fill: t.inkSoft }} width={26} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, background: t.surface, border: `1px solid ${t.border}` }} />
            <Line type="monotone" dataKey="hr" stroke={t.coral} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>SpO₂ & blood pressure</SectionLabel>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={patient.history}>
            <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
            <XAxis dataKey="t" tick={{ fontSize: 9, fill: t.inkSoft }} interval={4} />
            <YAxis tick={{ fontSize: 9, fill: t.inkSoft }} width={26} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, background: t.surface, border: `1px solid ${t.border}` }} />
            <Line type="monotone" dataKey="spo2" stroke={t.green} strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="sys" stroke={t.navy} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>All readings</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
          <StatTile icon={Heart} label="Heart rate" value={v.heartRate} unit="bpm" color={t.coral} bg={t.coralSoft} t={t} />
          <StatTile icon={Activity} label="Blood pressure" value={`${v.bpSys}/${v.bpDia}`} unit="mmHg" color={t.navy} bg={t.navySoft} t={t} />
          <StatTile icon={Droplets} label="SpO₂" value={v.spo2} unit="%" color={t.green} bg={t.greenSoft} t={t} />
          <StatTile icon={Thermometer} label="Temperature" value={v.temp} unit="°C" color={t.amber} bg={t.amberSoft} t={t} />
          <StatTile icon={Wind} label="Respiratory" value={v.resp} unit="/min" color={t.navy} bg={t.navySoft} t={t} />
          <StatTile icon={Droplets} label="Glucose" value={v.glucose} unit="mg/dL" color={t.amber} bg={t.amberSoft} t={t} />
          <StatTile icon={Moon} label="Sleep" value={v.sleepHours} unit="hrs" color={t.green} bg={t.greenSoft} t={t} />
          <StatTile icon={Footprints} label="Steps" value={v.steps} unit="" color={t.navy} bg={t.navySoft} t={t} />
          <StatTile icon={Flame} label="Calories" value={v.calories} unit="kcal" color={t.coral} bg={t.coralSoft} t={t} />
        </div>
      </Card>
    </div>
  );
}

function DietTab({ patient, t }) {
  const plan = useMemo(() => generateDietPlan(patient), [patient.id, patient.weight, patient.height]);
  return (
    <div>
      <Card t={t} style={{ background: t.greenSoft, border: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <UtensilsCrossed size={16} color={t.green} />
          <span style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 12.5, color: t.green }}>AI-GENERATED PLAN</span>
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: t.inkSoft }}>
          BMI {plan.bmi} ({plan.bmiLabel}) · Tailored to {patient.conditions.join(", ")}
        </div>
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 6, textAlign: "center" }}>
          <MacroBox t={t} label="Calories" value={plan.calories} unit="kcal" />
          <MacroBox t={t} label="Protein" value={plan.protein} unit="g" />
          <MacroBox t={t} label="Carbs" value={plan.carbs} unit="g" />
          <MacroBox t={t} label="Fat" value={plan.fat} unit="g" />
        </div>
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Meal plan</SectionLabel>
        <MealRow t={t} label="Breakfast" value={plan.breakfast} />
        <MealRow t={t} label="Lunch" value={plan.lunch} />
        <MealRow t={t} label="Dinner" value={plan.dinner} />
        <MealRow t={t} label="Snacks" value={plan.snacks} />
      </Card>
      <div style={{ height: 10 }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Card t={t}>
          <SectionLabel t={t}>Recommended</SectionLabel>
          {plan.recommend.map((f, i) => (
            <div key={i} style={{ fontFamily: FONT_BODY, fontSize: 12, color: t.green, padding: "3px 0" }}>✓ {f}</div>
          ))}
        </Card>
        <Card t={t}>
          <SectionLabel t={t}>Avoid</SectionLabel>
          {plan.avoid.map((f, i) => (
            <div key={i} style={{ fontFamily: FONT_BODY, fontSize: 12, color: t.coral, padding: "3px 0" }}>✕ {f}</div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function MacroBox({ t, label, value, unit }) {
  return (
    <div>
      <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 16, color: t.ink }}>{value}</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 9.5, color: t.inkSoft }}>{unit}</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 10, color: t.inkSoft, marginTop: 2, fontWeight: 600 }}>{label}</div>
    </div>
  );
}

function MealRow({ t, label, value }) {
  return (
    <div style={{ padding: "8px 0", borderBottom: `1px solid ${t.border}` }}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 700, color: t.navy, textTransform: "uppercase", letterSpacing: 0.3 }}>{label}</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: t.ink, marginTop: 2 }}>{value}</div>
    </div>
  );
}

function HydrationTab({ patient, t, onUpdatePatient }) {
  const h = patient.hydration;
  const pct = Math.min(100, Math.round((h.currentMl / h.goalMl) * 100));
  const addWater = (ml) => {
    onUpdatePatient(patient.id, (p) => ({ ...p, hydration: { ...p.hydration, currentMl: Math.min(p.hydration.goalMl + 500, p.hydration.currentMl + ml) } }));
  };
  return (
    <div>
      <Card t={t} style={{ textAlign: "center" }}>
        <SectionLabel t={t}>Today's hydration</SectionLabel>
        <div style={{ position: "relative", width: 140, height: 140, margin: "10px auto" }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={[{ v: pct }, { v: 100 - pct }]} dataKey="v" innerRadius={52} outerRadius={65} startAngle={90} endAngle={-270}>
                <Cell fill={t.navy} /><Cell fill={t.border} />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, color: t.ink }}>{pct}%</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 10, color: t.inkSoft }}>{h.currentMl}/{h.goalMl} ml</div>
          </div>
        </div>
        {pct < 50 && (
          <Pill_ bg={t.amberSoft} color={t.amber}>Low intake — reminder sent</Pill_>
        )}
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Caregiver log entry</SectionLabel>
        <div style={{ display: "flex", gap: 8 }}>
          {[100, 250, 500].map((ml) => (
            <button key={ml} onClick={() => addWater(ml)} style={{
              flex: 1, padding: "10px 0", borderRadius: 10, border: `1px solid ${t.border}`,
              background: t.navySoft, color: t.navy, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 12.5, cursor: "pointer",
            }}>+{ml} ml</button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function MedicationModal({ t, medication, onClose, onSave, onDelete }) {
  const isEdit = !!medication;
  const [form, setForm] = useState({
    name: medication?.name || "", dose: medication?.dose || "", freq: medication?.freq || "Once daily",
    dosesPerDay: medication?.taken?.length || 1, time: medication?.time || "",
    start: medication?.start || new Date().toISOString().slice(0, 10), end: medication?.end || "—",
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const canSave = form.name && form.dose;

  const field = (label, key, type = "text") => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 600, color: t.inkSoft, marginBottom: 4 }}>{label}</div>
      <input
        type={type} value={form[key]} onChange={(e) => set(key, e.target.value)}
        style={{ width: "100%", padding: "9px 11px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surfaceAlt, color: t.ink, fontFamily: FONT_BODY, fontSize: 13, outline: "none" }}
      />
    </div>
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,15,14,0.6)", zIndex: 95, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div className="pop-in" style={{ animation: "pop 0.2s ease-out", width: "100%", maxWidth: 480, background: t.surface, borderRadius: "20px 20px 0 0", padding: 20, maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 17, color: t.ink }}>{isEdit ? "Edit medication" : "Add medication"}</div>
          <button onClick={onClose} style={iconBtn(t)}><X size={16} color={t.ink} /></button>
        </div>
        {field("Medicine name", "name")}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Dosage", "dose")}
          {field("Frequency", "freq")}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Doses per day", "dosesPerDay", "number")}
          {field("Schedule times", "time")}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Start date", "start", "date")}
          {field("End date", "end")}
        </div>
        <button
          disabled={!canSave}
          onClick={() => {
            const count = Math.max(1, Number(form.dosesPerDay) || 1);
            const oldTaken = medication?.taken || [];
            const taken = Array.from({ length: count }, (_, i) => oldTaken[i] ?? false);
            onSave({
              id: medication?.id,
              name: form.name, dose: form.dose, freq: form.freq, time: form.time,
              start: form.start, end: form.end || "—", taken,
            });
          }}
          style={{
            width: "100%", marginTop: 6, padding: "12px 0", borderRadius: 12, border: "none",
            background: canSave ? t.navy : t.border, color: "#fff", fontFamily: FONT_BODY, fontWeight: 700,
            fontSize: 14, cursor: canSave ? "pointer" : "not-allowed",
          }}
        >
          {isEdit ? "Save changes" : "Add medication"}
        </button>
        {isEdit && (
          <button
            onClick={onDelete}
            style={{
              width: "100%", marginTop: 8, padding: "11px 0", borderRadius: 12, border: `1px solid ${t.coral}`,
              background: t.coralSoft, color: t.coral, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13, cursor: "pointer",
            }}
          >
            Remove medication
          </button>
        )}
      </div>
    </div>
  );
}

function MedicationsTab({ patient, t, onUpdatePatient }) {
  const [modal, setModal] = useState(null); // "add" | medication object | null

  const toggleTaken = (medId, idx) => {
    onUpdatePatient(patient.id, (p) => ({
      ...p,
      medications: p.medications.map((m) => m.id === medId ? { ...m, taken: m.taken.map((v, i) => i === idx ? !v : v) } : m),
    }));
  };

  const saveMedication = (med) => {
    const finalMed = med.id ? med : { ...med, id: `${patient.id}-m${Date.now()}` };
    onUpdatePatient(patient.id, (p) => {
      const exists = p.medications.some((m) => m.id === finalMed.id);
      return {
        ...p,
        medications: exists ? p.medications.map((m) => (m.id === finalMed.id ? finalMed : m)) : [...p.medications, finalMed],
      };
    });
    setModal(null);
  };

  const deleteMedication = (medId) => {
    onUpdatePatient(patient.id, (p) => ({ ...p, medications: p.medications.filter((m) => m.id !== medId) }));
    setModal(null);
  };

  return (
    <div>
      <button onClick={() => setModal("add")} style={{
        width: "100%", marginBottom: 10, padding: "11px 0", borderRadius: 12, border: `1px dashed ${t.navy}`,
        background: t.navySoft, color: t.navy, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13,
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
      }}>
        <Plus size={15} /> Add medication
      </button>
      {patient.medications.length === 0 && (
        <div style={{ textAlign: "center", padding: 24, color: t.inkSoft, fontFamily: FONT_BODY, fontSize: 12.5 }}>
          No medications recorded yet.
        </div>
      )}
      {patient.medications.map((m) => {
        const missed = m.taken.some((v) => !v);
        return (
          <div key={m.id} style={{ marginBottom: 10 }}>
            <Card t={t}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: t.amberSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Pill size={16} color={t.amber} />
                  </div>
                  <div>
                    <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13.5, color: t.ink }}>{m.name} <span style={{ fontWeight: 500, color: t.inkSoft }}>· {m.dose}</span></div>
                    <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: t.inkSoft }}>{m.freq} · {m.time}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {missed && <Pill_ bg={t.coralSoft} color={t.coral}>Missed dose</Pill_>}
                  <button onClick={() => setModal(m)} style={{ ...iconBtn(t), width: 28, height: 28 }}>
                    <Pencil size={13} color={t.navy} />
                  </button>
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                {m.taken.map((takenState, idx) => (
                  <button key={idx} onClick={() => toggleTaken(m.id, idx)} style={{
                    display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 8,
                    border: `1px solid ${takenState ? t.green : t.border}`, background: takenState ? t.greenSoft : t.surfaceAlt,
                    color: takenState ? t.green : t.inkSoft, fontFamily: FONT_BODY, fontSize: 11, fontWeight: 600, cursor: "pointer",
                  }}>
                    <Check size={12} /> Dose {idx + 1}
                  </button>
                ))}
              </div>
            </Card>
          </div>
        );
      })}
      {modal && (
        <MedicationModal
          t={t} medication={modal === "add" ? null : modal} onClose={() => setModal(null)}
          onSave={saveMedication} onDelete={() => deleteMedication(modal.id)}
        />
      )}
    </div>
  );
}

function RecordsEditModal({ t, records, onClose, onSave }) {
  const [form, setForm] = useState({
    history: records.history,
    diagnoses: records.diagnoses.join("\n"),
    labs: records.labs.map((l) => `${l.name} | ${l.value} | ${l.date}`).join("\n"),
    prescriptions: records.prescriptions.join("\n"),
    notes: records.notes.join("\n"),
    visits: records.visits.map((v) => `${v.date} | ${v.reason} | ${v.doctor}`).join("\n"),
    vaccinations: records.vaccinations.map((v) => `${v.name} | ${v.date}`).join("\n"),
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const lines = (s) => s.split("\n").map((l) => l.trim()).filter(Boolean);

  const textField = (label, key, hint, rows = 3) => (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 11, fontWeight: 600, color: t.inkSoft, marginBottom: 3 }}>{label}</div>
      {hint && <div style={{ fontFamily: FONT_BODY, fontSize: 10, color: t.inkSoft, marginBottom: 4, opacity: 0.8 }}>{hint}</div>}
      <textarea
        rows={rows} value={form[key]} onChange={(e) => set(key, e.target.value)}
        style={{ width: "100%", padding: "9px 11px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surfaceAlt, color: t.ink, fontFamily: FONT_BODY, fontSize: 12.5, outline: "none", resize: "vertical" }}
      />
    </div>
  );

  const handleSave = () => {
    const parseTriple = (s) => lines(s).map((l) => {
      const [a, b, c] = l.split("|").map((x) => (x || "").trim());
      return { a: a || "", b: b || "", c: c || "" };
    });
    const labs = parseTriple(form.labs).map((x) => ({ name: x.a, value: x.b, date: x.c }));
    const visits = parseTriple(form.visits).map((x) => ({ date: x.a, reason: x.b, doctor: x.c }));
    const vaccinations = lines(form.vaccinations).map((l) => {
      const [name, date] = l.split("|").map((x) => (x || "").trim());
      return { name: name || "", date: date || "" };
    });
    onSave({
      history: form.history,
      diagnoses: lines(form.diagnoses),
      labs, prescriptions: lines(form.prescriptions), notes: lines(form.notes), visits, vaccinations,
    });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,15,14,0.6)", zIndex: 95, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div className="pop-in" style={{ animation: "pop 0.2s ease-out", width: "100%", maxWidth: 480, background: t.surface, borderRadius: "20px 20px 0 0", padding: 20, maxHeight: "88vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 17, color: t.ink }}>Edit records</div>
          <button onClick={onClose} style={iconBtn(t)}><X size={16} color={t.ink} /></button>
        </div>
        {textField("Medical history", "history", null, 3)}
        {textField("Diagnoses", "diagnoses", "One per line")}
        {textField("Lab reports", "labs", "One per line — Name | Value | Date")}
        {textField("Prescriptions", "prescriptions", "One per line")}
        {textField("Doctor notes", "notes", "One per line")}
        {textField("Hospital visits", "visits", "One per line — Date | Reason | Doctor")}
        {textField("Vaccination history", "vaccinations", "One per line — Name | Date")}
        <button onClick={handleSave} style={{
          width: "100%", marginTop: 6, padding: "12px 0", borderRadius: 12, border: "none",
          background: t.navy, color: "#fff", fontFamily: FONT_BODY, fontWeight: 700, fontSize: 14, cursor: "pointer",
        }}>
          Save records
        </button>
      </div>
    </div>
  );
}

function RecordsTab({ patient, t, onUpdatePatient }) {
  const r = patient.records;
  const [showEdit, setShowEdit] = useState(false);
  return (
    <div>
      <button onClick={() => setShowEdit(true)} style={{
        width: "100%", marginBottom: 10, padding: "10px 0", borderRadius: 12, border: `1px dashed ${t.navy}`,
        background: t.navySoft, color: t.navy, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13,
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
      }}>
        <Pencil size={14} /> Edit records
      </button>
      <Card t={t}>
        <SectionLabel t={t}>Medical history</SectionLabel>
        <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: t.ink, lineHeight: 1.5 }}>{r.history || "No history recorded yet."}</div>
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Lab reports</SectionLabel>
        {r.labs.length === 0 && <EmptyNote t={t} />}
        {r.labs.map((l, i) => <DetailRow key={i} t={t} label={`${l.name} (${l.date})`} value={l.value} />)}
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Prescriptions</SectionLabel>
        {r.prescriptions.length === 0 && <EmptyNote t={t} />}
        {r.prescriptions.map((p, i) => <div key={i} style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: t.ink, padding: "4px 0" }}>• {p}</div>)}
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Doctor notes</SectionLabel>
        {r.notes.length === 0 && <EmptyNote t={t} />}
        {r.notes.map((n, i) => <div key={i} style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: t.inkSoft, padding: "4px 0" }}>"{n}"</div>)}
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Hospital visits</SectionLabel>
        {r.visits.length === 0 && <EmptyNote t={t} />}
        {r.visits.map((v, i) => <DetailRow key={i} t={t} label={v.date} value={`${v.reason} · ${v.doctor}`} />)}
      </Card>
      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Vaccination history</SectionLabel>
        {r.vaccinations.length === 0 && <EmptyNote t={t} />}
        {r.vaccinations.map((v, i) => <DetailRow key={i} t={t} label={v.name} value={v.date} />)}
      </Card>
      {patient.emergencyLog.length > 0 && (
        <>
          <div style={{ height: 10 }} />
          <Card t={t} style={{ background: t.coralSoft, border: "none" }}>
            <SectionLabel t={t}>Emergency events</SectionLabel>
            {patient.emergencyLog.map((e, i) => (
              <div key={i} style={{ fontFamily: FONT_BODY, fontSize: 12, color: t.coral, padding: "3px 0" }}>
                {e.time} — {e.alerts.map((a) => a.label).join(", ")}
              </div>
            ))}
          </Card>
        </>
      )}
      {showEdit && (
        <RecordsEditModal
          t={t} records={r} onClose={() => setShowEdit(false)}
          onSave={(updated) => { onUpdatePatient(patient.id, (p) => ({ ...p, records: updated })); setShowEdit(false); }}
        />
      )}
    </div>
  );
}

function EmptyNote({ t }) {
  return <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: t.inkSoft, padding: "4px 0", fontStyle: "italic" }}>Nothing recorded yet.</div>;
}

/* --------------------------------- SMARTWATCH -------------------------------- */

const VITAL_FIELDS = [
  { key: "heartRate", label: "Heart rate", unit: "bpm", icon: Heart },
  { key: "spo2", label: "SpO₂", unit: "%", icon: Droplets },
  { key: "bpSys", label: "BP systolic", unit: "mmHg", icon: Activity },
  { key: "bpDia", label: "BP diastolic", unit: "mmHg", icon: Activity },
  { key: "temp", label: "Body temp", unit: "°C", icon: Thermometer },
  { key: "resp", label: "Respiratory rate", unit: "/min", icon: Wind },
  { key: "glucose", label: "Blood glucose", unit: "mg/dL", icon: Droplets },
  { key: "sleepHours", label: "Sleep duration", unit: "hrs", icon: Moon },
  { key: "steps", label: "Step count", unit: "", icon: Footprints },
  { key: "calories", label: "Calories burned", unit: "kcal", icon: Flame },
];

function SmartWatchModule({ patients, connectedId, onConnect, t, onManualSync }) {
  const patient = patients.find((p) => p.id === connectedId);
  const [form, setForm] = useState({});
  const [justSynced, setJustSynced] = useState(false);

  useEffect(() => {
    if (patient) {
      const v = patient.vitals;
      setForm({
        heartRate: v.heartRate, spo2: v.spo2, bpSys: v.bpSys, bpDia: v.bpDia, temp: v.temp,
        resp: v.resp, glucose: v.glucose, sleepHours: v.sleepHours, steps: v.steps, calories: v.calories,
      });
    }
  }, [connectedId]);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSync = () => {
    if (!patient) return;
    const parsed = {};
    Object.entries(form).forEach(([k, v]) => { parsed[k] = v === "" || v == null ? patient.vitals[k] : Number(v); });
    onManualSync(patient.id, parsed);
    setJustSynced(true);
    setTimeout(() => setJustSynced(false), 1800);
  };

  return (
    <div style={{ padding: "18px 16px 90px" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 20, fontWeight: 700, color: t.ink }}>Smart Watch</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: t.inkSoft, marginTop: 2 }}>Manual vitals entry & patient sync</div>

      <Card t={t} style={{ marginTop: 14 }}>
        <SectionLabel t={t}>Link to patient</SectionLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {patients.map((p) => (
            <button key={p.id} onClick={() => onConnect(p.id)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 10,
              border: `1px solid ${connectedId === p.id ? t.green : t.border}`,
              background: connectedId === p.id ? t.greenSoft : t.surfaceAlt, cursor: "pointer", textAlign: "left",
            }}>
              <Avatar name={p.name} size={30} t={t} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 13, color: t.ink }}>{p.name}</div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 10.5, color: t.inkSoft }}>{p.id}</div>
              </div>
              {connectedId === p.id ? <Bluetooth size={16} color={t.green} /> : <div style={{ width: 16 }} />}
            </button>
          ))}
        </div>
      </Card>

      {patient && (
        <>
          <div style={{ height: 10 }} />
          <Card t={t} style={{ background: t.navySoft, border: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <Watch size={18} color={t.navy} />
              <span style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13, color: t.navy }}>Enter readings — {patient.name}</span>
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 11, color: t.inkSoft, marginBottom: 10 }}>
              Type in the values from the wearable device. Syncing updates this patient's vitals immediately.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {VITAL_FIELDS.map(({ key, label, unit, icon: Icon }) => (
                <div key={key}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
                    <Icon size={12} color={t.navy} />
                    <span style={{ fontFamily: FONT_BODY, fontSize: 10.5, fontWeight: 600, color: t.inkSoft }}>{label}{unit ? ` (${unit})` : ""}</span>
                  </div>
                  <input
                    type="number" value={form[key] ?? ""} onChange={(e) => setField(key, e.target.value)}
                    style={{
                      width: "100%", padding: "8px 10px", borderRadius: 9, border: `1px solid ${t.border}`,
                      background: t.surface, color: t.ink, fontFamily: FONT_MONO, fontSize: 13, outline: "none",
                    }}
                  />
                </div>
              ))}
            </div>
            <button onClick={handleSync} style={{
              width: "100%", marginTop: 12, padding: "11px 0", borderRadius: 10, border: "none",
              background: justSynced ? t.green : t.navy, color: "#fff", fontFamily: FONT_BODY, fontWeight: 700,
              fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            }}>
              {justSynced ? <><Check size={15} /> Synced to patient profile</> : <>Sync to patient</>}
            </button>
            <div style={{ marginTop: 10, opacity: 0.7 }}><EkgRibbon color={t.navy} height={20} /></div>
          </Card>
        </>
      )}
    </div>
  );
}

/* --------------------------------- ANALYTICS ---------------------------------- */

function Analytics({ patients, t }) {
  const [selectedId, setSelectedId] = useState(patients[0].id);
  const [range, setRange] = useState("Week");
  const patient = patients.find((p) => p.id === selectedId);

  const series = useMemo(() => {
    const points = range === "Day" ? 12 : range === "Week" ? 7 : 30;
    const label = range === "Day" ? "h" : range === "Week" ? "d" : "d";
    return Array.from({ length: points }, (_, i) => ({
      t: range === "Day" ? `${i * 2}:00` : `${label}${i + 1}`,
      hr: Math.round(patient.base.hr + (Math.random() * 14 - 7)),
      spo2: Math.round(Math.min(100, patient.base.spo2 + (Math.random() * 3 - 1.5))),
      sys: Math.round(patient.base.sys + (Math.random() * 10 - 5)),
      water: Math.round(1200 + Math.random() * 1500),
      adherence: Math.round(70 + Math.random() * 30),
      sleep: +(5 + Math.random() * 3).toFixed(1),
      steps: Math.round(patient.base.steps * (0.6 + Math.random() * 0.8)),
    }));
  }, [selectedId, range]);

  return (
    <div style={{ padding: "18px 16px 90px" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 20, fontWeight: 700, color: t.ink }}>Analytics</div>
      <div style={{ display: "flex", gap: 8, marginTop: 12, overflowX: "auto" }}>
        <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={selectStyle(t)}>
          {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        {["Day", "Week", "Month"].map((r) => (
          <button key={r} onClick={() => setRange(r)} style={{
            padding: "8px 13px", borderRadius: 10, border: `1px solid ${range === r ? "transparent" : t.border}`,
            background: range === r ? t.navy : t.surface, color: range === r ? "#fff" : t.ink,
            fontFamily: FONT_BODY, fontWeight: 600, fontSize: 12, cursor: "pointer", whiteSpace: "nowrap",
          }}>{r}</button>
        ))}
      </div>

      <div style={{ height: 12 }} />
      <Card t={t}>
        <SectionLabel t={t}>Heart rate trend</SectionLabel>
        <ResponsiveContainer width="100%" height={140}>
          <AreaChart data={series}>
            <defs><linearGradient id="hrg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={t.coral} stopOpacity={0.35} /><stop offset="100%" stopColor={t.coral} stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
            <XAxis dataKey="t" tick={{ fontSize: 9, fill: t.inkSoft }} />
            <YAxis tick={{ fontSize: 9, fill: t.inkSoft }} width={26} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, background: t.surface, border: `1px solid ${t.border}` }} />
            <Area type="monotone" dataKey="hr" stroke={t.coral} fill="url(#hrg)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ height: 10 }} />
      <Card t={t}>
        <SectionLabel t={t}>Blood pressure & SpO₂</SectionLabel>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
            <XAxis dataKey="t" tick={{ fontSize: 9, fill: t.inkSoft }} />
            <YAxis tick={{ fontSize: 9, fill: t.inkSoft }} width={26} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, background: t.surface, border: `1px solid ${t.border}` }} />
            <Line type="monotone" dataKey="sys" stroke={t.navy} strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="spo2" stroke={t.green} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ height: 10 }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Card t={t}>
          <SectionLabel t={t}>Water intake (ml)</SectionLabel>
          <ResponsiveContainer width="100%" height={110}>
            <BarChart data={series}>
              <XAxis dataKey="t" tick={{ fontSize: 8, fill: t.inkSoft }} />
              <Tooltip contentStyle={{ fontSize: 10, borderRadius: 8 }} />
              <Bar dataKey="water" fill={t.navy} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card t={t}>
          <SectionLabel t={t}>Med. adherence (%)</SectionLabel>
          <ResponsiveContainer width="100%" height={110}>
            <BarChart data={series}>
              <XAxis dataKey="t" tick={{ fontSize: 8, fill: t.inkSoft }} />
              <Tooltip contentStyle={{ fontSize: 10, borderRadius: 8 }} />
              <Bar dataKey="adherence" fill={t.green} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card t={t}>
          <SectionLabel t={t}>Sleep (hrs)</SectionLabel>
          <ResponsiveContainer width="100%" height={110}>
            <BarChart data={series}>
              <XAxis dataKey="t" tick={{ fontSize: 8, fill: t.inkSoft }} />
              <Tooltip contentStyle={{ fontSize: 10, borderRadius: 8 }} />
              <Bar dataKey="sleep" fill={t.amber} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card t={t}>
          <SectionLabel t={t}>Activity (steps)</SectionLabel>
          <ResponsiveContainer width="100%" height={110}>
            <BarChart data={series}>
              <XAxis dataKey="t" tick={{ fontSize: 8, fill: t.inkSoft }} />
              <Tooltip contentStyle={{ fontSize: 10, borderRadius: 8 }} />
              <Bar dataKey="steps" fill={t.coral} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

function selectStyle(t) {
  return {
    padding: "8px 10px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface,
    color: t.ink, fontFamily: FONT_BODY, fontSize: 12, fontWeight: 600, flexShrink: 0,
  };
}

/* ----------------------------------- APP ROOT --------------------------------- */

const SOS_ENABLED = true; // Emergency alert system — set to false to disable

const TABS = [
  { key: "dashboard", label: "Home", icon: Activity },
  { key: "patients", label: "Patients", icon: Users },
  { key: "watch", label: "Watch", icon: Watch },
  { key: "analytics", label: "Analytics", icon: TrendingUp },
];

export default function MediTrackApp() {
  const [dark, setDark] = useState(false);
  const t = dark ? THEME.dark : THEME.light;
  const [patients, setPatients] = useState(buildPatients);
  const [tab, setTab] = useState("dashboard");
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [connectedWatchId, setConnectedWatchId] = useState(RAW_PATIENTS[0].id);
  const [sos, setSos] = useState(null); // { patientId, alerts }
  const [sosAcknowledgedIds, setSosAcknowledgedIds] = useState(() => new Set());
  const tickRef = useRef(0);

  const updatePatient = useCallback((id, updater) => {
    setPatients((prev) => prev.map((p) => (p.id === id ? updater(p) : p)));
  }, []);

  const manualSyncVitals = useCallback((patientId, partialVitals) => {
    setPatients((prev) => prev.map((p) => {
      if (p.id !== patientId) return p;
      const nv = { ...p.vitals, ...partialVitals };
      const alerts = checkThresholds(nv);
      if (SOS_ENABLED && alerts.length > 0 && !sosAcknowledgedIds.has(patientId)) {
        setSos((cur) => cur || { patientId, alerts });
      }
      return {
        ...p,
        vitals: nv,
        status: SOS_ENABLED ? (alerts.length > 0 ? "critical" : "active") : p.status,
        history: [...p.history.slice(1), { t: "now", hr: nv.heartRate, spo2: nv.spo2, sys: nv.bpSys, dia: nv.bpDia, temp: nv.temp }],
      };
    }));
  }, [sosAcknowledgedIds]);

  // live sync simulation
  useEffect(() => {
    const interval = setInterval(() => {
      tickRef.current += 1;
      setPatients((prev) => prev.map((p) => {
        if (p.id !== connectedWatchId) {
          // gentle idle drift for all other patients too, so dashboards feel alive
          const nv = jitterVitals(p.vitals, false);
          return { ...p, vitals: nv };
        }
        const forceAlert = SOS_ENABLED && !sosAcknowledgedIds.has(p.id) && tickRef.current % 9 === 0; // occasional demo spike
        const nv = jitterVitals(p.vitals, forceAlert);
        const alerts = checkThresholds(nv);
        if (SOS_ENABLED && alerts.length > 0 && !sos && !sosAcknowledgedIds.has(p.id)) {
          setSos({ patientId: p.id, alerts });
        }
        return {
          ...p,
          vitals: nv,
          status: SOS_ENABLED && alerts.length > 0 ? "critical" : (p.status === "critical" ? "active" : p.status),
          history: [...p.history.slice(1), { t: "now", hr: nv.heartRate, spo2: nv.spo2, sys: nv.bpSys, dia: nv.bpDia, temp: nv.temp }],
        };
      }));
    }, 4000);
    return () => clearInterval(interval);
  }, [connectedWatchId, sos, sosAcknowledgedIds]);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);
  const sosPatient = sos ? patients.find((p) => p.id === sos.patientId) : null;

  const dismissSOS = () => {
    if (sos) {
      updatePatient(sos.patientId, (p) => ({
        ...p,
        emergencyLog: [{ time: new Date().toLocaleTimeString(), alerts: sos.alerts }, ...p.emergencyLog],
        status: "active",
      }));
      setSosAcknowledgedIds((prev) => new Set(prev).add(sos.patientId));
    }
    setSos(null);
  };

  return (
    <div style={{
      fontFamily: FONT_BODY, background: t.bg, minHeight: "100vh", maxWidth: 480, margin: "0 auto",
      position: "relative", transition: "background 0.2s",
    }}>
      <FontLoader />

      {selectedPatient ? (
        <PatientProfile patient={selectedPatient} t={t} onBack={() => setSelectedPatientId(null)} onUpdatePatient={updatePatient} />
      ) : (
        <>
          {tab === "dashboard" && <Dashboard patients={patients} t={t} onOpenPatient={setSelectedPatientId} dark={dark} setDark={setDark} />}
          {tab === "patients" && (
            <PatientsList
              patients={patients} t={t} onOpenPatient={setSelectedPatientId}
              onAddPatient={(p) => setPatients((prev) => [{ ...p, vitals: seedVitals(p.base), history: genHistory(p.base), hydration: { goalMl: Math.round(p.weight * 33), currentMl: 0 }, medications: [], records: { history: "New patient — no history recorded yet.", diagnoses: p.conditions, labs: [], prescriptions: [], notes: [], visits: [], vaccinations: [] }, emergencyLog: [] }, ...prev])}
            />
          )}
          {tab === "watch" && <SmartWatchModule patients={patients} connectedId={connectedWatchId} onConnect={setConnectedWatchId} t={t} onManualSync={manualSyncVitals} />}
          {tab === "analytics" && <Analytics patients={patients} t={t} />}
        </>
      )}

      {!selectedPatient && (
        <div style={{
          position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480,
          background: t.surface, borderTop: `1px solid ${t.border}`, display: "flex", padding: "8px 6px",
          boxShadow: "0 -2px 12px rgba(0,0,0,0.05)",
        }}>
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)} style={{
              flex: 1, background: "none", border: "none", display: "flex", flexDirection: "column",
              alignItems: "center", gap: 3, padding: "6px 0", cursor: "pointer",
            }}>
              <Icon size={19} color={tab === key ? t.navy : t.inkSoft} />
              <span style={{ fontSize: 10, fontFamily: FONT_BODY, fontWeight: 600, color: tab === key ? t.navy : t.inkSoft }}>{label}</span>
            </button>
          ))}
        </div>
      )}

      {sosPatient && <SOSOverlay patient={sosPatient} alerts={sos.alerts} t={t} onDismiss={dismissSOS} />}
    </div>
  );
}
