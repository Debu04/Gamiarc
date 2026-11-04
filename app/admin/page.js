import Link from 'next/link';

export const metadata = {
  title: 'Admin Gateway – Gamiarc Internal Portal',
  description: 'Gamiarc internal administration and monitoring portal.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 max-w-md mx-auto">
      <div className="p-8 rounded-3xl bg-[#0b0f19] border border-white/10 shadow-2xl backdrop-blur-xl text-center">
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

        <span className="text-[0.65rem] font-bold tracking-[0.2em] text-[#3b82f6] uppercase mb-2 block">
          Cortenity Security Perimeter
        </span>
        <h1 className="text-2xl font-black text-white tracking-tight mb-2">
          Admin Center
        </h1>
        <p className="text-xs text-[#94a3b8] mb-8 leading-relaxed">
          Authorized personnel only. All access attempts, session timestamps, and IP addresses are monitored and logged.
        </p>

        {/* Informational security box */}
        <div className="mb-6 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] text-left">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#94a3b8] mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Gateway Status: Enforced</span>
          </div>
          <p className="text-[0.75rem] text-[#64748b] leading-normal">
            Platform administrative management is restricted to private corporate VPNs and hardware key verification. Public access is disabled.
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/"
            className="block w-full py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-bold uppercase tracking-wider transition-colors"
          >
            Return to Homepage
          </Link>
          <a
            href="mailto:contact@gamiarc.com?subject=Admin%20Inquiry"
            className="block text-xs text-[#64748b] hover:text-[#94a3b8] transition-colors"
          >
            Contact System Administrator
          </a>
        </div>
      </div>
    </div>
  );
}

