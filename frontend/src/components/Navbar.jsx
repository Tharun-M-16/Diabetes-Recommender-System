import { Link, useLocation } from 'react-router-dom'

const NAV_LINKS = [
  { label: 'Home',         to: '/'                  },
  { label: 'Assessment',   to: '/predict'           },
  { label: 'How It Works', href: '/#how-it-works'   },
  { label: 'About Model',  href: '/#features'       },
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6 h-[58px] flex items-center justify-between gap-8">

        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="grid grid-cols-2 gap-[3px]">
            <div className="h-[9px] w-[9px] rounded-full bg-blue-400" />
            <div className="h-[9px] w-[9px] rounded-full bg-blue-800" />
            <div className="h-[9px] w-[9px] rounded-full bg-blue-800" />
            <div className="h-[9px] w-[9px] rounded-full bg-slate-900" />
          </div>
          <span className="font-bold text-slate-900 text-[15px] tracking-tight">DiabetesRx</span>
        </Link>

        {/* Center nav */}
        <nav className="hidden md:flex items-center gap-7 flex-1 justify-center">
          {NAV_LINKS.map(({ label, to, href }) =>
            to ? (
              <Link
                key={label}
                to={to}
                className={`text-sm font-medium transition-colors ${
                  pathname === to ? 'text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {label}
              </Link>
            ) : (
              <a
                key={label}
                href={href}
                className="text-sm text-slate-500 hover:text-slate-900 transition-colors font-medium"
              >
                {label}
              </a>
            )
          )}
        </nav>

        {/* Right CTA */}
        <div className="flex-shrink-0">
          <Link
            to="/predict"
            className="text-sm font-semibold bg-blue-500 hover:bg-blue-600 text-white
              px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            Check Risk →
          </Link>
        </div>
      </div>
    </header>
  )
}
