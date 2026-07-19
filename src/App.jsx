import React, { useState, useEffect, useCallback } from "react";
import { Fuel, Droplet, TrendingUp, TrendingDown, Users, FileText, Plus, Clock, AlertTriangle, Gauge, CreditCard, Banknote, Menu, X, Wallet, UtensilsCrossed, Wrench, Receipt, Trash2, UserCog } from "lucide-react";

// ---------- Constants ----------
const FUEL_META = {
  petrol: { label: "Petrol", color: "#FF9F1C", gradient: "linear-gradient(135deg, #FFB238 0%, #FF5D73 100%)", ring: "#FF9F1C33" },
  diesel: { label: "Diesel", color: "#22D3B7", gradient: "linear-gradient(135deg, #2FE0C4 0%, #3B82F6 100%)", ring: "#22D3B733" },
};

const ACCENT_GRADIENT = "linear-gradient(135deg, #FFC93C 0%, #FF7A59 100%)";
const ACCENT_SOLID = "#FFC93C";
const CASH_COLOR = "#34D399";
const CARD_COLOR = "#B794F6";
const CARD_GRADIENT = "linear-gradient(135deg, #C7A6FF 0%, #8B5CF6 100%)";

const SHIFT_LABELS = ["Morning", "Evening", "Night"];

const EXPENSE_CATEGORIES = [
  { key: "food", label: "Food", icon: UtensilsCrossed },
  { key: "maintenance", label: "Maintenance", icon: Wrench },
  { key: "utility", label: "Utility", icon: Receipt },
  { key: "misc", label: "Misc", icon: Wallet },
];

const NAV_ITEMS = [
  { key: "dashboard", icon: Gauge, label: "Dashboard" },
  { key: "sale", icon: TrendingDown, label: "Sale Entry" },
  { key: "purchase", icon: TrendingUp, label: "Purchase Entry" },
  { key: "shift", icon: Users, label: "Shift Management" },
  { key: "staff", icon: Wallet, label: "Staff & Expenses" },
  { key: "report", icon: FileText, label: "Daily Report" },
];

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

const uid = () => Math.random().toString(36).slice(2, 10);
const todayStr = () => new Date().toISOString().slice(0, 10);
const timeStr = () => new Date().toTimeString().slice(0, 5);

const DEFAULT_STATE = {
  fuels: {
    petrol: { price: 272, stock: 5000, capacity: 10000 },
    diesel: { price: 258, stock: 4000, capacity: 10000 },
  },
  sales: [],
  purchases: [],
  shifts: [],
  staff: [],
  expenses: [],
};

// ---------- Small UI atoms ----------
function Card({ children, className = "" }) {
  return (
    <div
      className={`pp-card-hover rounded-2xl border ${className}`}
      style={{ background: "#142A3D", borderColor: "#25415A", boxShadow: "0 4px 14px rgba(0,0,0,0.18)" }}
    >
      {children}
    </div>
  );
}

function StatChip({ icon: Icon, label, value, sub, accent, gradient }) {
  return (
    <Card className="p-5 flex-1 min-w-[180px]">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-widest font-semibold" style={{ color: "#7C93A3" }}>
          {label}
        </span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: gradient || accent, boxShadow: `0 3px 10px ${accent}55` }}
        >
          <Icon size={15} style={{ color: "#0B1220" }} strokeWidth={2.5} />
        </div>
      </div>
      <div className="text-2xl font-bold" style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>
        {value}
      </div>
      {sub && (
        <div className="text-xs mt-1" style={{ color: "#7C93A3" }}>
          {sub}
        </div>
      )}
    </Card>
  );
}

function GaugeDial({ fuelKey, fuel }) {
  const meta = FUEL_META[fuelKey];
  const pct = Math.max(0, Math.min(100, (fuel.stock / fuel.capacity) * 100));
  const angle = (pct / 100) * 180; // 0-180deg sweep
  const low = pct < 20;
  const gradId = `gauge-grad-${fuelKey}`;
  return (
    <Card className="p-5 flex flex-col items-center">
      <div className="flex items-center gap-2 mb-2 self-start">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: meta.gradient }}>
          <Droplet size={14} style={{ color: "#0B1220" }} strokeWidth={2.5} />
        </div>
        <span className="font-semibold tracking-wide" style={{ color: "#EAF2F5", fontFamily: "'Rajdhani', sans-serif", fontSize: "1.05rem" }}>
          {meta.label.toUpperCase()} TANK
        </span>
      </div>
      <svg viewBox="0 0 200 110" className="w-full max-w-[220px]">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={fuelKey === "petrol" ? "#FFB238" : "#2FE0C4"} />
            <stop offset="100%" stopColor={fuelKey === "petrol" ? "#FF5D73" : "#3B82F6"} />
          </linearGradient>
        </defs>
        <path d="M 15 100 A 85 85 0 0 1 185 100" fill="none" stroke="#0B1E2D" strokeWidth="16" strokeLinecap="round" />
        <path
          d="M 15 100 A 85 85 0 0 1 185 100"
          fill="none"
          stroke={low ? "#F5576C" : `url(#${gradId})`}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * 267} 267`}
        />
        <g transform={`rotate(${angle - 90} 100 100)`}>
          <line x1="100" y1="100" x2="100" y2="30" stroke="#EAF2F5" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx="100" cy="100" r="6" fill="#EAF2F5" />
      </svg>
      <div className="text-3xl font-bold -mt-2" style={{ color: low ? "#F5576C" : "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>
        {fuel.stock.toLocaleString()} L
      </div>
      <div className="text-xs mt-1" style={{ color: "#7C93A3" }}>
        of {fuel.capacity.toLocaleString()} L capacity · Rs {fuel.price}/L
      </div>
      {low && (
        <div className="flex items-center gap-1 mt-2 text-xs font-medium" style={{ color: "#F5576C" }}>
          <AlertTriangle size={13} /> Low stock — reorder soon
        </div>
      )}
    </Card>
  );
}

function NavItem({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="pp-navitem flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150"
      style={{
        background: active ? ACCENT_GRADIENT : "transparent",
        color: active ? "#0B1E2D" : "#B7C6D1",
      }}
    >
      <Icon size={17} />
      {label}
    </button>
  );
}

function MobileNavItem({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-1 flex-1 py-2.5 transition-colors"
      style={{ color: active ? ACCENT_SOLID : "#7C93A3" }}
    >
      <Icon size={19} />
      <span className="text-[10px] font-medium leading-none">{label}</span>
    </button>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span style={{ color: "#7C93A3" }}>{label}</span>
      {children}
    </label>
  );
}

const inputStyle = {
  background: "#0B1E2D",
  border: "1px solid #25415A",
  color: "#EAF2F5",
};

// ---------- Main App ----------
export default function PetrolPumpApp() {
  const [state, setState] = useState(DEFAULT_STATE);
  const [tab, setTab] = useState("dashboard");
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const clock = useClock();

  // load from local storage (browser) — merged safely with defaults
  // so old saved data (from before a new feature was added) never crashes the app
  useEffect(() => {
    try {
      const saved = localStorage.getItem("pump-data");
      if (saved) {
        const parsed = JSON.parse(saved);
        setState({
          ...DEFAULT_STATE,
          ...parsed,
          fuels: { ...DEFAULT_STATE.fuels, ...(parsed.fuels || {}) },
          sales: parsed.sales || [],
          purchases: parsed.purchases || [],
          shifts: parsed.shifts || [],
          staff: parsed.staff || [],
          expenses: parsed.expenses || [],
        });
      }
    } catch (e) {
      console.error("Failed to load saved data", e);
    } finally {
      setLoaded(true);
    }
  }, []);

  const persist = useCallback((next) => {
    setState(next);
    try {
      localStorage.setItem("pump-data", JSON.stringify(next));
    } catch (e) {
      console.error("Storage save failed", e);
    }
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  // ----- Actions -----
  const addSale = (sale) => {
    const fuel = state.fuels[sale.fuel];
    if (sale.liters > fuel.stock) {
      showToast(`Not enough ${FUEL_META[sale.fuel].label} in stock!`);
      return;
    }
    const next = {
      ...state,
      fuels: {
        ...state.fuels,
        [sale.fuel]: { ...fuel, stock: +(fuel.stock - sale.liters).toFixed(2) },
      },
      sales: [{ id: uid(), ...sale }, ...state.sales],
    };
    persist(next);
    showToast("Sale recorded");
  };

  const addPurchase = (p) => {
    const fuel = state.fuels[p.fuel];
    const next = {
      ...state,
      fuels: {
        ...state.fuels,
        [p.fuel]: { ...fuel, stock: +(fuel.stock + p.liters).toFixed(2) },
      },
      purchases: [{ id: uid(), ...p }, ...state.purchases],
    };
    persist(next);
    showToast("Purchase added to stock");
  };

  const updatePrice = (fuelKey, price) => {
    const next = { ...state, fuels: { ...state.fuels, [fuelKey]: { ...state.fuels[fuelKey], price } } };
    persist(next);
  };

  const startShift = ({ staffId, staffName, label }) => {
    const next = {
      ...state,
      shifts: [
        { id: uid(), staffId, staffName, label, date: todayStr(), startTime: timeStr(), endTime: null },
        ...state.shifts,
      ],
    };
    persist(next);
    showToast(`${staffName}'s shift started`);
  };

  const endShift = (shiftId) => {
    const next = {
      ...state,
      shifts: state.shifts.map((s) => (s.id === shiftId ? { ...s, endTime: timeStr() } : s)),
    };
    persist(next);
    showToast("Shift ended");
  };

  const addStaff = (member) => {
    const next = { ...state, staff: [{ id: uid(), ...member }, ...state.staff] };
    persist(next);
    showToast("Staff member added");
  };

  const removeStaff = (id) => {
    const next = { ...state, staff: state.staff.filter((s) => s.id !== id) };
    persist(next);
    showToast("Staff member removed");
  };

  const addExpense = (expense) => {
    const next = { ...state, expenses: [{ id: uid(), ...expense }, ...state.expenses] };
    persist(next);
    showToast("Expense recorded");
  };

  if (!loaded) {
    return (
      <div className="h-full w-full flex items-center justify-center" style={{ background: "#0B1E2D", minHeight: 500 }}>
        <div style={{ color: "#7C93A3" }}>Loading pump data…</div>
      </div>
    );
  }

  const todaySales = state.sales.filter((s) => s.date === todayStr());
  const todayPurchases = state.purchases.filter((p) => p.date === todayStr());
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.amount, 0);
  const todayLiters = todaySales.reduce((sum, s) => sum + s.liters, 0);

  return (
    <div
      className="w-full flex flex-col md:flex-row"
      style={{
        background: "radial-gradient(ellipse 120% 80% at 15% -10%, #24304F 0%, #0B1220 45%), radial-gradient(ellipse 100% 60% at 100% 110%, #1A2E42 0%, #0B1220 55%)",
        minHeight: 640,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;700&display=swap');
        .pp-tab-enter { animation: pp-fade-in 0.25s ease; }
        @keyframes pp-fade-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        .pp-navitem:hover { background: #1D3345 !important; }
        .pp-card-hover:hover { border-color: #33546E !important; transition: border-color 0.2s ease; transform: translateY(-1px); }
        .pp-card-hover { transition: transform 0.2s ease, border-color 0.2s ease; }
      `}</style>

      {/* Top header — mobile */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: "#1D3345", background: "#0F2233" }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: ACCENT_GRADIENT }}>
            <Fuel size={17} style={{ color: "#0B1220" }} strokeWidth={2.5} />
          </div>
          <span style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: "1.05rem", color: "#EAF2F5", letterSpacing: "0.03em" }}>
            PUMP CONTROL
          </span>
        </div>
        <button onClick={() => setMobileNavOpen((v) => !v)} className="p-1.5 rounded-lg" style={{ color: "#EAF2F5" }}>
          {mobileNavOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile dropdown nav */}
      {mobileNavOpen && (
        <div className="md:hidden flex flex-col gap-1 px-3 py-2 border-b" style={{ borderColor: "#1D3345", background: "#0F2233" }}>
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item.key}
              icon={item.icon}
              label={item.label}
              active={tab === item.key}
              onClick={() => {
                setTab(item.key);
                setMobileNavOpen(false);
              }}
            />
          ))}
        </div>
      )}

      {/* Sidebar — desktop */}
      <div className="hidden md:flex w-60 shrink-0 p-4 flex-col gap-1 border-r" style={{ borderColor: "#1D3345" }}>
        <div className="px-2 py-3 mb-3 flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: ACCENT_GRADIENT, boxShadow: "0 4px 14px rgba(255,150,60,0.35)" }}>
            <Fuel size={18} style={{ color: "#0B1220" }} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: "1.15rem", color: "#EAF2F5", letterSpacing: "0.03em", lineHeight: 1.1 }}>
              PUMP CONTROL
            </div>
            <div style={{ fontSize: "0.68rem", color: "#5C7688", letterSpacing: "0.04em" }}>FUEL STATION SYSTEM</div>
          </div>
        </div>
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.key} icon={item.icon} label={item.label} active={tab === item.key} onClick={() => setTab(item.key)} />
        ))}

        <div className="mt-auto px-3 py-3 rounded-xl flex items-center gap-2" style={{ background: "#0F2233" }}>
          <Clock size={14} style={{ color: "#7C93A3" }} />
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.8rem", color: "#EAF2F5" }}>
              {clock.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
            <div style={{ fontSize: "0.65rem", color: "#5C7688" }}>{clock.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 p-4 sm:p-6 relative overflow-auto pb-20 md:pb-6">
        {toast && (
          <div
            className="fixed md:absolute top-4 right-4 md:right-6 left-4 md:left-auto px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg z-20"
            style={{ background: ACCENT_GRADIENT, color: "#0B1E2D" }}
          >
            {toast}
          </div>
        )}

        <div key={tab} className="pp-tab-enter">
          {tab === "dashboard" && (
            <Dashboard state={state} todayRevenue={todayRevenue} todayLiters={todayLiters} todaySales={todaySales} />
          )}
          {tab === "sale" && <SaleForm fuels={state.fuels} onSubmit={addSale} />}
          {tab === "purchase" && <PurchaseForm fuels={state.fuels} onSubmit={addPurchase} onPriceUpdate={updatePrice} />}
          {tab === "shift" && <ShiftForm shifts={state.shifts} staff={state.staff} onStart={startShift} onEnd={endShift} />}
          {tab === "staff" && (
            <StaffExpensesForm
              staff={state.staff}
              expenses={state.expenses}
              onAddStaff={addStaff}
              onRemoveStaff={removeStaff}
              onAddExpense={addExpense}
            />
          )}
          {tab === "report" && <DailyReport state={state} />}
        </div>
      </div>

      {/* Bottom nav — mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 flex justify-around items-center py-2 border-t z-10" style={{ borderColor: "#1D3345", background: "#0F2233" }}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg"
              style={{ color: active ? ACCENT_SOLID : "#7C93A3" }}
            >
              <Icon size={19} />
              <span style={{ fontSize: "0.6rem", fontWeight: 500 }}>{item.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Dashboard ----------
function Dashboard({ state, todayRevenue, todayLiters, todaySales }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: "1.6rem", color: "#EAF2F5" }}>
          Today's Overview
        </h1>
        <p className="text-sm" style={{ color: "#7C93A3" }}>{new Date().toDateString()}</p>
      </div>

      <div className="flex gap-4 flex-wrap">
        <StatChip icon={TrendingUp} label="Today's Revenue" value={`Rs ${todayRevenue.toLocaleString()}`} accent="#FFC93C" gradient={ACCENT_GRADIENT} />
        <StatChip icon={Droplet} label="Litres Sold Today" value={`${todayLiters.toFixed(1)} L`} accent="#22D3B7" gradient={FUEL_META.diesel.gradient} />
        <StatChip icon={FileText} label="Transactions Today" value={todaySales.length} accent="#B794F6" gradient={CARD_GRADIENT} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {Object.entries(state.fuels).map(([key, fuel]) => (
          <GaugeDial key={key} fuelKey={key} fuel={fuel} />
        ))}
      </div>

      <Card className="p-5">
        <h3 className="text-sm font-semibold mb-3" style={{ color: "#EAF2F5" }}>Recent Sales</h3>
        {todaySales.length === 0 ? (
          <p className="text-sm" style={{ color: "#7C93A3" }}>No sales recorded yet today.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {todaySales.slice(0, 6).map((s) => (
              <div key={s.id} className="flex justify-between text-sm py-1.5 border-b" style={{ borderColor: "#1D3345" }}>
                <span style={{ color: "#B7C6D1" }}>
                  {s.time} · <span style={{ color: FUEL_META[s.fuel].color }}>{FUEL_META[s.fuel].label}</span>
                  {s.payment && (
                    <span className="ml-2 text-xs" style={{ color: "#7C93A3" }}>
                      {s.payment === "card" ? "· Card" : "· Cash"}
                    </span>
                  )}
                </span>
                <span style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>
                  {s.liters.toFixed(2)} L — Rs {s.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// ---------- Sale Form ----------
function SaleForm({ fuels, onSubmit }) {
  const [fuel, setFuel] = useState("petrol");
  const [mode, setMode] = useState("liters");
  const [input, setInput] = useState("");
  const [payment, setPayment] = useState("cash");

  const price = fuels[fuel].price;
  const num = parseFloat(input) || 0;
  const liters = mode === "liters" ? num : num / price;
  const amount = mode === "liters" ? num * price : num;

  const submit = () => {
    if (num <= 0) return;
    onSubmit({
      fuel,
      mode,
      payment,
      liters: +liters.toFixed(2),
      amount: +amount.toFixed(2),
      price,
      date: todayStr(),
      time: timeStr(),
    });
    setInput("");
  };

  return (
    <div className="max-w-lg flex flex-col gap-5">
      <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: "1.6rem", color: "#EAF2F5" }}>New Sale</h1>

      <Card className="p-6 flex flex-col gap-4">
        <Field label="Fuel Type">
          <div className="flex gap-2">
            {Object.entries(FUEL_META).map(([key, meta]) => (
              <button
                key={key}
                onClick={() => setFuel(key)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{
                  background: fuel === key ? meta.gradient : "#0B1E2D",
                  color: fuel === key ? "#0B1E2D" : "#B7C6D1",
                  border: `1px solid ${fuel === key ? meta.color : "#25415A"}`,
                }}
              >
                {meta.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Sale By">
          <div className="flex gap-2">
            {[
              { key: "liters", label: "Litres" },
              { key: "amount", label: "Rupees (Rs)" },
            ].map((m) => (
              <button
                key={m.key}
                onClick={() => setMode(m.key)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{
                  background: mode === m.key ? "#25415A" : "transparent",
                  color: "#EAF2F5",
                  border: "1px solid #25415A",
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label={mode === "liters" ? "Litres" : "Amount (Rs)"}>
          <input
            type="number"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mode === "liters" ? "e.g. 5" : "e.g. 1000"}
            className="px-3 py-2.5 rounded-xl outline-none"
            style={inputStyle}
          />
        </Field>

        <Field label="Payment Method">
          <div className="flex gap-2">
            <button
              onClick={() => setPayment("cash")}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
              style={{
                background: payment === "cash" ? "linear-gradient(135deg, #4ADE80 0%, #22C55E 100%)" : "transparent",
                color: payment === "cash" ? "#0B1220" : "#EAF2F5",
                border: `1px solid ${payment === "cash" ? "#4ADE80" : "#25415A"}`,
              }}
            >
              <Banknote size={15} /> Cash
            </button>
            <button
              onClick={() => setPayment("card")}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
              style={{
                background: payment === "card" ? CARD_GRADIENT : "transparent",
                color: payment === "card" ? "#0B1220" : "#EAF2F5",
                border: `1px solid ${payment === "card" ? "#B794F6" : "#25415A"}`,
              }}
            >
              <CreditCard size={15} /> Card
            </button>
          </div>
        </Field>

        <div className="flex justify-between text-sm px-1" style={{ color: "#7C93A3" }}>
          <span>Price/L: Rs {price}</span>
          <span>
            {mode === "liters" ? `= Rs ${amount.toFixed(0)}` : `= ${liters.toFixed(2)} L`}
          </span>
        </div>

        <button
          onClick={submit}
          disabled={num <= 0}
          className="mt-2 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
          style={{ background: num > 0 ? ACCENT_GRADIENT : "#25415A", color: num > 0 ? "#0B1E2D" : "#7C93A3" }}
        >
          <Plus size={17} /> Record Sale
        </button>
      </Card>
    </div>
  );
}

// ---------- Purchase Form ----------
function PurchaseForm({ fuels, onSubmit, onPriceUpdate }) {
  const [fuel, setFuel] = useState("petrol");
  const [liters, setLiters] = useState("");
  const [cost, setCost] = useState("");
  const [supplier, setSupplier] = useState("");
  const [newPrice, setNewPrice] = useState(fuels.petrol.price);

  useEffect(() => setNewPrice(fuels[fuel].price), [fuel]); // eslint-disable-line

  const submit = () => {
    const l = parseFloat(liters) || 0;
    if (l <= 0) return;
    onSubmit({
      fuel,
      liters: l,
      cost: parseFloat(cost) || 0,
      supplier: supplier || "—",
      date: todayStr(),
      time: timeStr(),
    });
    setLiters("");
    setCost("");
    setSupplier("");
  };

  return (
    <div className="max-w-lg flex flex-col gap-5">
      <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: "1.6rem", color: "#EAF2F5" }}>Fuel Received (Purchase)</h1>

      <Card className="p-6 flex flex-col gap-4">
        <Field label="Fuel Type">
          <div className="flex gap-2">
            {Object.entries(FUEL_META).map(([key, meta]) => (
              <button
                key={key}
                onClick={() => setFuel(key)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{
                  background: fuel === key ? meta.gradient : "#0B1E2D",
                  color: fuel === key ? "#0B1E2D" : "#B7C6D1",
                  border: `1px solid ${fuel === key ? meta.color : "#25415A"}`,
                }}
              >
                {meta.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Litres Received">
          <input type="number" value={liters} onChange={(e) => setLiters(e.target.value)} placeholder="e.g. 3000" className="px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
        </Field>

        <Field label="Total Cost Paid to Supplier (Rs, optional)">
          <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="e.g. 780000" className="px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
        </Field>

        <Field label="Supplier Name (optional)">
          <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="e.g. PSO Depot" className="px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
        </Field>

        <button onClick={submit} className="mt-2 py-3 rounded-xl font-semibold flex items-center justify-center gap-2" style={{ background: FUEL_META.diesel.gradient, color: "#0B1E2D" }}>
          <Plus size={17} /> Add to Stock
        </button>
      </Card>

      <Card className="p-6 flex flex-col gap-3">
        <h3 className="text-sm font-semibold" style={{ color: "#EAF2F5" }}>Update Selling Price — {FUEL_META[fuel].label}</h3>
        <div className="flex gap-3 items-center">
          <input
            type="number"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            className="px-3 py-2.5 rounded-xl outline-none flex-1"
            style={inputStyle}
          />
          <button
            onClick={() => onPriceUpdate(fuel, parseFloat(newPrice) || 0)}
            className="px-4 py-2.5 rounded-xl font-semibold text-sm"
            style={{ background: "#25415A", color: "#EAF2F5" }}
          >
            Update Price
          </button>
        </div>
      </Card>
    </div>
  );
}

// ---------- Shift Form ----------
function ShiftForm({ shifts, staff, onStart, onEnd }) {
  const [label, setLabel] = useState("Morning");
  const [staffId, setStaffId] = useState("");

  const submit = () => {
    if (!staffId) return;
    const member = staff.find((s) => s.id === staffId);
    if (!member) return;
    onStart({ staffId: member.id, staffName: member.name, label });
    setStaffId("");
  };

  const todayShifts = shifts.filter((s) => s.date === todayStr());
  const activeShifts = todayShifts.filter((s) => !s.endTime);
  const completedShifts = todayShifts.filter((s) => s.endTime);

  const duration = (start, end) => {
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    let mins = eh * 60 + em - (sh * 60 + sm);
    if (mins < 0) mins += 24 * 60; // crossed midnight
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  return (
    <div className="max-w-lg flex flex-col gap-5">
      <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: "1.6rem", color: "#EAF2F5" }}>Shift Management</h1>

      {staff.length === 0 ? (
        <Card className="p-6">
          <p className="text-sm" style={{ color: "#7C93A3" }}>
            No staff members added yet. Please go to the <span style={{ color: ACCENT_SOLID, fontWeight: 600 }}>"Staff & Expenses"</span> tab
            first to add staff, then assign them to a shift here.
          </p>
        </Card>
      ) : (
        <Card className="p-6 flex flex-col gap-4">
          <Field label="Shift">
            <div className="flex gap-2">
              {SHIFT_LABELS.map((s) => (
                <button
                  key={s}
                  onClick={() => setLabel(s)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                  style={{
                    background: label === s ? ACCENT_GRADIENT : "#0B1E2D",
                    color: label === s ? "#0B1220" : "#B7C6D1",
                    border: `1px solid ${label === s ? "#FFC93C" : "#25415A"}`,
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Staff Member">
            <select
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              className="px-3 py-2.5 rounded-xl outline-none"
              style={inputStyle}
            >
              <option value="">Select staff member…</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.role}
                </option>
              ))}
            </select>
          </Field>

          <button
            onClick={submit}
            disabled={!staffId}
            className="mt-2 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
            style={{ background: staffId ? ACCENT_GRADIENT : "#25415A", color: staffId ? "#0B1220" : "#7C93A3" }}
          >
            <Plus size={17} /> Start Shift
          </button>
        </Card>
      )}

      <Card className="p-6">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "#EAF2F5" }}>
          <Clock size={15} style={{ color: "#34D399" }} /> Currently On Shift
        </h3>
        {activeShifts.length === 0 ? (
          <p className="text-sm" style={{ color: "#7C93A3" }}>No staff currently on shift.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {activeShifts.map((s) => (
              <div key={s.id} className="flex justify-between items-center text-sm py-2 border-b" style={{ borderColor: "#1D3345" }}>
                <div>
                  <span style={{ color: "#EAF2F5", fontWeight: 600 }}>{s.staffName}</span>
                  <span style={{ color: ACCENT_SOLID }}> · {s.label}</span>
                  <div style={{ color: "#7C93A3", fontSize: "0.75rem" }}>Started at {s.startTime}</div>
                </div>
                <button
                  onClick={() => onEnd(s.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                  style={{ background: "linear-gradient(135deg, #FF8A65 0%, #F5576C 100%)", color: "#0B1220" }}
                >
                  End Shift
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "#EAF2F5" }}>
          <Clock size={15} /> Completed Today
        </h3>
        {completedShifts.length === 0 ? (
          <p className="text-sm" style={{ color: "#7C93A3" }}>No shifts completed yet today.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {completedShifts.map((s) => (
              <div key={s.id} className="flex justify-between items-center text-sm py-2 border-b" style={{ borderColor: "#1D3345" }}>
                <div>
                  <span style={{ color: "#EAF2F5", fontWeight: 600 }}>{s.staffName}</span>
                  <span style={{ color: ACCENT_SOLID }}> · {s.label}</span>
                  <div style={{ color: "#7C93A3", fontSize: "0.75rem" }}>
                    {s.startTime} → {s.endTime}
                  </div>
                </div>
                <span style={{ color: "#B7C6D1", fontFamily: "'JetBrains Mono', monospace", fontSize: "0.8rem" }}>
                  {duration(s.startTime, s.endTime)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// ---------- Staff & Expenses ----------
function StaffExpensesForm({ staff, expenses, onAddStaff, onRemoveStaff, onAddExpense }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [salary, setSalary] = useState("");

  const [category, setCategory] = useState("food");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const submitStaff = () => {
    const s = parseFloat(salary) || 0;
    if (!name.trim() || s <= 0) return;
    onAddStaff({ name: name.trim(), role: role.trim() || "Attendant", salary: s });
    setName("");
    setRole("");
    setSalary("");
  };

  const submitExpense = () => {
    const a = parseFloat(amount) || 0;
    if (a <= 0) return;
    onAddExpense({ category, amount: a, note: note.trim(), date: todayStr(), time: timeStr() });
    setAmount("");
    setNote("");
  };

  const todayExpenses = expenses.filter((e) => e.date === todayStr());
  const totalMonthlySalary = staff.reduce((a, s) => a + s.salary, 0);
  const dailySalaryCost = totalMonthlySalary / 30;

  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: "1.6rem", color: "#EAF2F5" }}>
        Staff & Expenses
      </h1>

      {/* Staff directory */}
      <Card className="p-6 flex flex-col gap-4">
        <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: "#EAF2F5" }}>
          <UserCog size={16} style={{ color: ACCENT_SOLID }} /> Add Staff Member
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Field label="Name">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ali" className="px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
          </Field>
          <Field label="Role">
            <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Attendant" className="px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
          </Field>
          <Field label="Monthly Salary (Rs)">
            <input type="number" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="e.g. 30000" className="px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
          </Field>
        </div>
        <button onClick={submitStaff} className="py-3 rounded-xl font-semibold flex items-center justify-center gap-2" style={{ background: ACCENT_GRADIENT, color: "#0B1220" }}>
          <Plus size={17} /> Add Staff Member
        </button>

        {staff.length > 0 && (
          <div className="flex flex-col gap-2 mt-2">
            {staff.map((s) => (
              <div key={s.id} className="flex justify-between items-center text-sm py-2 border-b" style={{ borderColor: "#1D3345" }}>
                <div>
                  <span style={{ color: "#EAF2F5", fontWeight: 600 }}>{s.name}</span>
                  <span style={{ color: "#7C93A3" }}> — {s.role}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>Rs {s.salary.toLocaleString()}/mo</span>
                  <button onClick={() => onRemoveStaff(s.id)} style={{ color: "#F5576C" }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
            <div className="flex justify-between text-sm pt-2" style={{ color: "#7C93A3" }}>
              <span>Total Monthly Payroll</span>
              <span style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>
                Rs {totalMonthlySalary.toLocaleString()} (~Rs {dailySalaryCost.toFixed(0)}/day)
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Daily expenses */}
      <Card className="p-6 flex flex-col gap-4">
        <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: "#EAF2F5" }}>
          <Receipt size={16} style={{ color: ACCENT_SOLID }} /> Add Daily Expense
        </h3>
        <Field label="Category">
          <div className="flex gap-2 flex-wrap">
            {EXPENSE_CATEGORIES.map((c) => {
              const Icon = c.icon;
              const active = category === c.key;
              return (
                <button
                  key={c.key}
                  onClick={() => setCategory(c.key)}
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5"
                  style={{
                    background: active ? ACCENT_GRADIENT : "#0B1E2D",
                    color: active ? "#0B1220" : "#B7C6D1",
                    border: `1px solid ${active ? "#FFC93C" : "#25415A"}`,
                  }}
                >
                  <Icon size={14} /> {c.label}
                </button>
              );
            })}
          </div>
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Amount (Rs)">
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 500" className="px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
          </Field>
          <Field label="Note (optional)">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Lunch for staff" className="px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
          </Field>
        </div>
        <button onClick={submitExpense} className="py-3 rounded-xl font-semibold flex items-center justify-center gap-2" style={{ background: "linear-gradient(135deg, #FF8A65 0%, #F5576C 100%)", color: "#0B1220" }}>
          <Plus size={17} /> Add Expense
        </button>

        {todayExpenses.length > 0 && (
          <div className="flex flex-col gap-2 mt-2">
            <h4 className="text-xs uppercase tracking-widest font-semibold" style={{ color: "#7C93A3" }}>Today's Expenses</h4>
            {todayExpenses.map((e) => {
              const meta = EXPENSE_CATEGORIES.find((c) => c.key === e.category) || EXPENSE_CATEGORIES[3];
              const Icon = meta.icon;
              return (
                <div key={e.id} className="flex justify-between items-center text-sm py-1.5 border-b" style={{ borderColor: "#1D3345" }}>
                  <span className="flex items-center gap-2" style={{ color: "#B7C6D1" }}>
                    <Icon size={14} style={{ color: ACCENT_SOLID }} /> {meta.label}{e.note ? ` — ${e.note}` : ""}
                  </span>
                  <span style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>Rs {e.amount.toLocaleString()}</span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

// ---------- Daily Report ----------
function DailyReport({ state }) {
  const today = todayStr();
  const todaySales = state.sales.filter((s) => s.date === today);
  const todayPurchases = state.purchases.filter((p) => p.date === today);
  const todayShifts = state.shifts.filter((s) => s.date === today);

  const byFuel = (key) => {
    const sold = todaySales.filter((s) => s.fuel === key);
    const bought = todayPurchases.filter((p) => p.fuel === key);
    return {
      litersSold: sold.reduce((a, s) => a + s.liters, 0),
      revenue: sold.reduce((a, s) => a + s.amount, 0),
      litersBought: bought.reduce((a, p) => a + p.liters, 0),
    };
  };

  const totalRevenue = todaySales.reduce((a, s) => a + s.amount, 0);
  const totalLiters = todaySales.reduce((a, s) => a + s.liters, 0);
  const cashTotal = todaySales.filter((s) => (s.payment || "cash") === "cash").reduce((a, s) => a + s.amount, 0);
  const cardTotal = todaySales.filter((s) => s.payment === "card").reduce((a, s) => a + s.amount, 0);

  const todayExpenses = (state.expenses || []).filter((e) => e.date === today);
  const totalExpenses = todayExpenses.reduce((a, e) => a + e.amount, 0);
  const totalMonthlySalary = (state.staff || []).reduce((a, s) => a + s.salary, 0);
  const dailySalaryCost = totalMonthlySalary / 30;
  const netProfit = totalRevenue - totalExpenses - dailySalaryCost;

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div>
        <h1 style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: "1.6rem", color: "#EAF2F5" }}>
          Daily Report
        </h1>
        <p className="text-sm" style={{ color: "#7C93A3" }}>{new Date().toDateString()}</p>
      </div>

      <div className="flex gap-4 flex-wrap">
        <StatChip icon={TrendingUp} label="Total Revenue Today" value={`Rs ${totalRevenue.toLocaleString()}`} accent="#FFC93C" gradient={ACCENT_GRADIENT} />
        <StatChip icon={Droplet} label="Total Litres Sold" value={`${totalLiters.toFixed(1)} L`} accent="#22D3B7" gradient={FUEL_META.diesel.gradient} />
      </div>

      <Card className="p-5">
        <h3 className="text-sm font-semibold mb-3" style={{ color: "#EAF2F5" }}>Profit & Loss (Today)</h3>
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span style={{ color: "#B7C6D1" }}>Revenue</span>
            <span style={{ color: "#34D399", fontFamily: "'JetBrains Mono', monospace" }}>+ Rs {totalRevenue.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "#B7C6D1" }}>Expenses (Food/Maintenance/Misc)</span>
            <span style={{ color: "#F5576C", fontFamily: "'JetBrains Mono', monospace" }}>− Rs {totalExpenses.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "#B7C6D1" }}>Staff Salary (prorated daily)</span>
            <span style={{ color: "#F5576C", fontFamily: "'JetBrains Mono', monospace" }}>− Rs {dailySalaryCost.toFixed(0)}</span>
          </div>
          <div className="flex justify-between pt-2 mt-1 border-t" style={{ borderColor: "#25415A" }}>
            <span className="font-semibold" style={{ color: "#EAF2F5" }}>Net Profit</span>
            <span
              className="font-bold text-lg"
              style={{ color: netProfit >= 0 ? "#34D399" : "#F5576C", fontFamily: "'JetBrains Mono', monospace" }}
            >
              Rs {netProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      </Card>


      <Card className="p-5">
        <h3 className="text-sm font-semibold mb-3" style={{ color: "#EAF2F5" }}>Cash vs Card — Reconciliation</h3>
        <div className="flex gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl" style={{ background: "#0B1E2D" }}>
              <Banknote size={18} style={{ color: CASH_COLOR }} />
            </div>
            <div>
              <div className="text-xs" style={{ color: "#7C93A3" }}>Cash Received</div>
              <div className="text-lg font-bold" style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>
                Rs {cashTotal.toLocaleString()}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl" style={{ background: "#0B1E2D" }}>
              <CreditCard size={18} style={{ color: CARD_COLOR }} />
            </div>
            <div>
              <div className="text-xs" style={{ color: "#7C93A3" }}>Card Received</div>
              <div className="text-lg font-bold" style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>
                Rs {cardTotal.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-sm font-semibold mb-3" style={{ color: "#EAF2F5" }}>Fuel-wise Breakdown</h3>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ color: "#7C93A3" }} className="text-left">
              <th className="pb-2 font-medium">Fuel</th>
              <th className="pb-2 font-medium">Sold (L)</th>
              <th className="pb-2 font-medium">Revenue (Rs)</th>
              <th className="pb-2 font-medium">Received (L)</th>
              <th className="pb-2 font-medium">Remaining Stock (L)</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(state.fuels).map(([key, fuel]) => {
              const b = byFuel(key);
              return (
                <tr key={key} className="border-t" style={{ borderColor: "#1D3345" }}>
                  <td className="py-2.5 font-medium" style={{ color: FUEL_META[key].color }}>{FUEL_META[key].label}</td>
                  <td className="py-2.5" style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>{b.litersSold.toFixed(1)}</td>
                  <td className="py-2.5" style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>{b.revenue.toLocaleString()}</td>
                  <td className="py-2.5" style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>{b.litersBought.toFixed(1)}</td>
                  <td className="py-2.5" style={{ color: "#EAF2F5", fontFamily: "'JetBrains Mono', monospace" }}>{fuel.stock.toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <Card className="p-5">
        <h3 className="text-sm font-semibold mb-3" style={{ color: "#EAF2F5" }}>Shifts Today</h3>
        {todayShifts.length === 0 ? (
          <p className="text-sm" style={{ color: "#7C93A3" }}>No shifts logged today.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {todayShifts.map((s) => (
              <div key={s.id} className="text-sm flex justify-between" style={{ color: "#B7C6D1" }}>
                <span>
                  <span className="font-semibold" style={{ color: ACCENT_SOLID }}>{s.label}:</span> {s.staffName}
                </span>
                <span style={{ color: "#7C93A3", fontSize: "0.8rem" }}>
                  {s.startTime} → {s.endTime || "still on shift"}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
