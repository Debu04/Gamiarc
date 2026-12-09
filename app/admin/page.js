import Link from 'next/link';
import AdminAdManagerPanel from '../../components/ads/AdminAdManagerPanel';

export const metadata = {
  title: 'Admin Gateway',
  description: 'GamiArc internal administration and monitoring portal.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* ===== HERO SECTION ===== */}
      <section className="relative text-center pb-8 mb-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[360px] bg-white/[0.03] rounded-full blur-[120px] pointer-events-none"></div>

        <div className="inline-flex items-center gap-2.5 version-badge px-5 py-2 rounded-full mb-6 relative z-10">
          <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse"></span>
          <span className="text-[0.65rem] font-semibold tracking-[0.2em] text-[#93c5fd] uppercase">
            Cortenity Security Perimeter
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.08] mb-6 max-w-3xl mx-auto relative z-10">
          Admin <span className="hero-title-grad">Center</span>
        </h1>

        <p className="text-[#94a3b8] text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8 relative z-10">
          Authorized personnel only. All access attempts, session timestamps, and IP addresses are monitored and logged.
        </p>
      </section>

      {/* ===== ADMIN GATEWAY CARD ===== */}
      <section className="mb-12 max-w-2xl mx-auto">
        <div className="game-card rounded-3xl p-8 sm:p-12 text-center shadow-2xl">
          {/* Security Shield Icon */}
          <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-3">
            Encrypted Gateway
          </h2>
          <p className="text-xs sm:text-sm text-[#94a3b8] mb-8 leading-relaxed max-w-md mx-auto">
            Platform administrative management is restricted to authorized Cortenity personnel. Public access is disabled.
          </p>

          {/* Informational security box */}
          <div className="mb-8 p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-left">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#94a3b8] mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Gateway Status: Enforced & Active</span>
            </div>
            <p className="text-xs text-[#64748b] leading-relaxed">
              All administrative requests are authenticated and logged. Unauthorized attempts are prohibited and recorded for security compliance.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className="px-8 py-3.5 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold tracking-wide transition-all shadow-[0_0_24px_rgba(37,99,235,0.4)]"
            >
              Return to Homepage
            </Link>
            <a
              href="mailto:contact@gamiarc.com?subject=Admin%20Inquiry"
              className="px-8 py-3.5 rounded-full bg-white/8 hover:bg-white/12 border border-white/15 text-white text-sm font-bold tracking-wide transition-colors"
            >
              Contact Administrator
            </a>
          </div>
        </div>
      </section>

      {/* ===== CENTRAL ADMANAGER PANEL ===== */}
      <AdminAdManagerPanel />
    </div>
  );
}
