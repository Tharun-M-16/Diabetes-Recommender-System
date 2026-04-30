import { Link } from 'react-router-dom'

const STATS = [
  { value: '768',   label: 'Training Samples' },
  { value: '14',    label: 'Model Features'   },
  { value: '76%',   label: 'Accuracy'         },
  { value: '0.845', label: 'AUC Score'        },
]

const STEPS = [
  { n: '01', icon: '📝', title: 'Enter Your Data',  desc: 'Fill in 8 clinical parameters from your latest medical check-up.' },
  { n: '02', icon: '🧠', title: 'AI Analysis',      desc: 'Our ensemble model analyses 14 engineered features in milliseconds.' },
  { n: '03', icon: '📋', title: 'Get Your Results', desc: 'Receive a risk score, confidence %, and personalised recommendations.' },
]

const FEATURES = [
  { icon: '🩸', bg: 'bg-red-50',    title: 'Glucose Analysis',  desc: 'Plasma glucose combined with 6 engineered interaction features for deeper clinical insight.' },
  { icon: '⚖️', bg: 'bg-amber-50',  title: 'BMI & Lifestyle',   desc: 'BMI, age and pedigree score combined via smart feature engineering for richer signal.' },
  { icon: '🧬', bg: 'bg-violet-50', title: 'KNN Imputation',    desc: 'Missing clinical values recovered using K-Nearest Neighbours instead of naive medians.' },
  { icon: '🤖', bg: 'bg-blue-50',   title: 'Ensemble Model',    desc: 'Threshold-optimised RF + HistGradientBoosting on full 768-sample Pima dataset, AUC 0.845.' },
]

export default function HomePage() {
  return (
    <div>

      {/* ══════════════════════════════════════════════════════════════
          HERO — 3-column grid with sticky-note side cards
      ══════════════════════════════════════════════════════════════ */}
      <section className="grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-4
        items-stretch py-10 min-h-[640px]">

        {/* ── LEFT COLUMN ── */}
        <div className="hidden lg:flex flex-col justify-between py-3 items-start">

          {/* Sticky note 1 — yellow */}
          <div className="relative w-[210px] bg-[#fff9b1] shadow-[0_6px_24px_rgba(0,0,0,0.10)]
            rounded-lg p-4 rotate-[-3deg] border border-yellow-200/70">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-5 w-5
              bg-red-500 rounded-full shadow border-2 border-red-300" />
            <p className="text-slate-700 text-[11.5px] leading-[1.7] mt-1"
              style={{ fontFamily: '"Patrick Hand", cursive, sans-serif' }}>
              🩸 Check fasting glucose every morning — early detection changes everything!
            </p>
          </div>

          {/* Sticky note 2 — blue */}
          <div className="relative w-[200px] bg-[#dbeafe] shadow-[0_6px_24px_rgba(0,0,0,0.10)]
            rounded-lg p-4 rotate-[2.5deg] border border-blue-200/70 self-end">
            <div className="absolute -top-3 left-[40%] h-5 w-5 bg-blue-500 rounded-full
              shadow border-2 border-blue-300" />
            <p className="text-blue-900 text-[11.5px] leading-[1.7] mt-1"
              style={{ fontFamily: '"Patrick Hand", cursive, sans-serif' }}>
              💊 Take meds with meals. Log your insulin dose after each injection.
            </p>
          </div>

          {/* Daily Tip banner */}
          <div className="w-[220px] bg-white rounded-2xl border border-slate-100
            shadow-[0_4px_16px_rgba(0,0,0,0.08)] p-3.5">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
              💡 Daily Tip
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              🥤 Drink 8+ glasses of water daily — hydration helps regulate blood sugar levels naturally.
            </p>
          </div>

          {/* Checkmark badge */}
          <div className="flex items-center gap-2.5 bg-white shadow-md rounded-2xl
            px-4 py-3 border border-slate-100">
            <div className="h-8 w-8 bg-green-100 rounded-xl flex items-center justify-center text-base">
              ✅
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold">Assessment</p>
              <p className="text-xs font-bold text-slate-800">Completed</p>
            </div>
          </div>

        </div>

        {/* ── CENTER ── */}
        <div className="text-center px-4">
          {/* Floating stethoscope icon */}
          <div className="mx-auto mb-6 h-[60px] w-[60px] bg-white
            shadow-[0_4px_20px_rgba(0,0,0,0.12)] rounded-2xl flex items-center
            justify-center border border-slate-100">
            <div className="h-11 w-11 bg-gradient-to-br from-blue-500 to-cyan-400
              rounded-xl flex items-center justify-center text-2xl">
              🩺
            </div>
          </div>

          <h1 className="text-[3rem] sm:text-[4rem] lg:text-[4.5rem] font-black
            text-slate-900 leading-[1.0] tracking-[-0.02em]">
            Predict, assess,
          </h1>
          <h1 className="text-[3rem] sm:text-[4rem] lg:text-[4.5rem] font-black
            text-slate-900 leading-[1.0] tracking-[-0.02em] mb-2">
            and treat
          </h1>
          <h2 className="text-[2.4rem] sm:text-[3rem] lg:text-[3.6rem] font-black
            text-slate-400 leading-[1.0] tracking-[-0.02em] mb-6">
            all in one place
          </h2>
          <p className="text-slate-500 text-sm sm:text-base max-w-xs mx-auto
            leading-relaxed mb-8">
            Efficiently assess your diabetes risk and boost your health outcomes.
          </p>
          <Link
            to="/predict"
            className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600
              text-white font-semibold px-7 py-3.5 rounded-xl shadow-lg text-sm
              transition-all duration-200 hover:-translate-y-0.5
              hover:shadow-xl hover:shadow-blue-200"
          >
            Get free assessment
          </Link>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="hidden lg:flex flex-col justify-between py-3 items-end">

          {/* Reminder card */}
          <div className="w-[210px] bg-white shadow-[0_6px_24px_rgba(0,0,0,0.10)]
            rounded-2xl p-4 border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-slate-800">Reminders</p>
              <span className="text-[10px] text-slate-400 bg-slate-100
                px-2 py-0.5 rounded-full">Checks</span>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-[10px] text-slate-400 font-semibold mb-0.5">Today's Meeting</p>
              <p className="text-xs font-bold text-slate-800">Endocrinologist Check-up</p>
              <p className="text-[10px] text-slate-400 mt-2">Time</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-blue-500 text-[11px]">🕐</span>
                <span className="text-[10px] font-bold text-blue-500">10:00 – 10:45</span>
              </div>
            </div>
          </div>

          {/* Sticky note 3 — green */}
          <div className="relative w-[200px] bg-[#d1fae5] shadow-[0_6px_24px_rgba(0,0,0,0.10)]
            rounded-lg p-4 rotate-[2.5deg] border border-green-200/70 self-start">
            <div className="absolute -top-3 left-[45%] h-5 w-5 bg-green-500 rounded-full
              shadow border-2 border-green-300" />
            <p className="text-green-900 text-[11.5px] leading-[1.7] mt-1"
              style={{ fontFamily: '"Patrick Hand", cursive, sans-serif' }}>
              🥦 Eat low-GI foods. 30 min walk daily keeps HbA1c in check!
            </p>
          </div>

          {/* Sticky note 4 — pink */}
          <div className="relative w-[200px] bg-[#fce7f3] shadow-[0_6px_24px_rgba(0,0,0,0.10)]
            rounded-lg p-4 rotate-[-2deg] border border-pink-200/70">
            <div className="absolute -top-3 left-[55%] h-5 w-5 bg-pink-400 rounded-full
              shadow border-2 border-pink-300" />
            <p className="text-pink-900 text-[11.5px] leading-[1.7] mt-1"
              style={{ fontFamily: '"Patrick Hand", cursive, sans-serif' }}>
              😴 Sleep 7–8 hrs! Poor sleep raises blood sugar — rest is part of the treatment.
            </p>
          </div>

          {/* HbA1c result card */}
          <div className="w-[210px] bg-white shadow-[0_6px_24px_rgba(0,0,0,0.10)]
            rounded-2xl p-4 border border-slate-100">
            <p className="text-[10px] text-slate-400 font-bold uppercase
              tracking-widest mb-3">Today's Parameters</p>
            {[
              { label: 'Glucose', val: '126 mg/dL', pct: 72, color: 'bg-blue-500'   },
              { label: 'BMI',     val: '28.5',      pct: 58, color: 'bg-orange-400' },
              { label: 'HbA1c',   val: '6.4%',      pct: 85, color: 'bg-red-400'   },
            ].map(({ label, val, pct, color }) => (
              <div key={label} className="mb-2.5 last:mb-0">
                <div className="flex justify-between mb-1">
                  <span className="text-[11px] font-semibold text-slate-700">{label}</span>
                  <span className="text-[10px] text-slate-400">{val}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full`}
                    style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          STATS BAR
      ══════════════════════════════════════════════════════════════ */}
      <section className="border-t border-b border-slate-200 bg-white py-8 mb-16">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-200">
          {STATS.map(({ value, label }) => (
            <div key={label} className="text-center px-6">
              <p className="text-3xl sm:text-4xl font-black text-slate-900">{value}</p>
              <p className="text-sm text-slate-500 mt-1 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-4 mb-20">
        <div className="text-center mb-12">
          <span className="inline-block text-xs font-bold text-blue-500 tracking-widest
            uppercase bg-blue-50 px-4 py-1.5 rounded-full mb-3">
            Simple Process
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            How It Works
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {STEPS.map(({ n, icon, title, desc }) => (
            <div key={n} className="text-center bg-white rounded-2xl p-7 shadow-sm
              border border-slate-200 hover:shadow-md hover:-translate-y-0.5
              transition-all duration-200">
              <div className="mx-auto mb-4 h-[52px] w-[52px] rounded-2xl bg-slate-900
                flex items-center justify-center text-2xl shadow-md">
                {icon}
              </div>
              <p className="text-[10px] font-black text-slate-400 tracking-[0.15em] mb-1.5">{n}</p>
              <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════════════════════════ */}
      <section id="features" className="max-w-5xl mx-auto px-4 mb-20">
        <div className="text-center mb-12">
          <span className="inline-block text-xs font-bold text-blue-500 tracking-widest
            uppercase bg-blue-50 px-4 py-1.5 rounded-full mb-3">
            Under The Hood
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            What Powers The Prediction
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FEATURES.map(({ icon, bg, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl p-6 shadow-sm border
              border-slate-200 flex gap-4 items-start hover:shadow-md
              hover:-translate-y-0.5 transition-all duration-200">
              <div className={`flex-shrink-0 h-12 w-12 rounded-2xl ${bg} flex items-center
                justify-center text-2xl shadow-sm`}>
                {icon}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-1.5">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="bg-slate-900 rounded-3xl p-12 sm:p-16 text-center text-white
          shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 w-72 h-72 bg-white/[0.03] rounded-full
            translate-x-24 -translate-y-24" />
          <div className="absolute left-0 bottom-0 w-56 h-56 bg-white/[0.03] rounded-full
            -translate-x-20 translate-y-20" />
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-black mb-3 tracking-tight">
              Ready to check your risk?
            </h2>
            <p className="text-slate-400 text-sm sm:text-base mb-8 max-w-md mx-auto leading-relaxed">
              The assessment takes less than 2 minutes. Early awareness can make all the difference.
            </p>
            <Link
              to="/predict"
              className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600
                font-semibold px-8 py-3.5 rounded-xl text-sm transition-all duration-200
                hover:-translate-y-0.5 shadow-lg hover:shadow-blue-500/25"
            >
              Begin Assessment →
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}

