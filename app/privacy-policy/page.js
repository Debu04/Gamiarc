import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy – Gamiarc & Cortenity Platforms',
  description:
    'Comprehensive Privacy Policy for Gamiarc by Cortenity Platforms. Learn about anonymous browser play, local storage sandboxing, cookie policies, and GDPR/CCPA/COPPA compliance.',
  keywords: 'gamiarc privacy policy, cortenity privacy, anonymous gaming, local storage security, coppa gaming',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-[#cbd5e1]">
      {/* ===== HEADER ===== */}
      <div className="text-center pb-6 mb-8 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-white/[0.03] rounded-full blur-[120px] pointer-events-none"></div>

        <div className="inline-flex items-center gap-2.5 version-badge px-5 py-2 rounded-full mb-6 relative z-10">
          <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse"></span>
          <span className="text-[0.65rem] font-semibold tracking-[0.2em] text-[#93c5fd] uppercase">
            Legal & Data Governance
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-[1.08] mb-4 relative z-10">
          Privacy <span className="hero-title-grad">Policy</span>
        </h1>

        <p className="text-xs sm:text-sm text-[#64748b] leading-relaxed relative z-10 max-w-xl mx-auto">
          Effective Date: January 1, 2026 &bull; Last Revised: November 2026 &bull; Entity: Cortenity Platforms (Subhra Prakash Mohanty as AI Artz)
        </p>
      </div>

      {/* ===== QUICK SUMMARY BANNER ===== */}
      <div className="game-card rounded-2xl p-6 sm:p-7 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#3b82f6] block mb-1">
            Privacy-by-Default Commitment
          </span>
          <h2 className="text-lg font-bold text-white mb-2">We Do Not Sell or Harvest Your Personal Data</h2>
          <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed max-w-2xl">
            Gamiarc is intentionally engineered so you can play without creating an account. Match states, sound preferences, and high scores are securely sandboxed in your browser&rsquo;s local storage and never sent to central database trackers.
          </p>
        </div>
        <Link
          href="/games"
          className="px-6 py-2.5 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold whitespace-nowrap transition-colors flex-shrink-0"
        >
          Play Anonymously
        </Link>
      </div>

      {/* ===== DETAILED ARTICLES (Consistent Game-Card Modules) ===== */}
      <div className="space-y-5 text-sm leading-relaxed">
        {/* Article 1 */}
        <section className="game-card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-3 flex items-center gap-2">
            <span className="text-[#3b82f6]">1.</span> Scope & Data Controller
          </h2>
          <p className="text-[#94a3b8] mb-3">
            This Privacy Policy governs the access, collection, and storage practices of <strong className="text-white">Gamiarc</strong> (accessible at <code className="text-white">gamiarc.com</code>), owned and operated by <strong className="text-white">Cortenity Platforms</strong> under the leadership of founder <strong className="text-white">Subhra Prakash Mohanty</strong> (operating professionally as <strong className="text-white">AI Artz</strong>).
          </p>
          <p className="text-[#94a3b8]">
            This policy applies across all web properties, subdomains, and embedded mini-game modules hosted under Gamiarc and should be read alongside our companion services (including <a href="https://qlexia.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">Qlexia.com</a> and <a href="https://cortenity.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">Cortenity.com</a>).
          </p>
        </section>

        {/* Article 2 */}
        <section className="game-card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-3 flex items-center gap-2">
            <span className="text-[#3b82f6]">2.</span> Information Architecture & What We Collect
          </h2>
          <p className="text-[#94a3b8] mb-4">
            Unlike traditional gaming portals that mandate persistent registration, social sign-ins, and invasive identity trackers, Gamiarc collects the bare minimum data required to deliver high-performance gameplay:
          </p>
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
              <strong className="text-white block text-sm mb-1">A. Local Browser Storage (localStorage)</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                When you play Neon Ludo, Neon Tic-Tac-Toe, or future puzzle games, your custom player aliases, turn preferences, sound toggle settings, and local match statistics are written directly to your device via the HTML5 <code className="text-white">localStorage</code> API under namespaced keys (e.g. <code className="text-[#3b82f6]">gamiarc_game_*</code>). This data is completely isolated to your device and is never uploaded or synched to external servers.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
              <strong className="text-white block text-sm mb-1">B. Infrastructure & Security Logs</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                When your browser requests web assets from our servers, standard HTTP access logs are temporarily recorded (including your internet protocol [IP] address, browser user-agent header, language preference, referring URL, and request timestamp). These logs are processed purely for network security, DDoS mitigation, and bot detection.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
              <strong className="text-white block text-sm mb-1">C. Direct Voluntary Correspondence</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                If you contact us via <code className="text-[#3b82f6]">contact@gamiarc.com</code> or our contact portal, we receive your email address, name, and message contents. We use this information solely to address your support request or developer partnership inquiry.
              </p>
            </div>
          </div>
        </section>

        {/* Article 3 */}
        <section className="game-card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-3 flex items-center gap-2">
            <span className="text-[#3b82f6]">3.</span> Cookies, Web Storage & Tracking Technologies
          </h2>
          <p className="text-[#94a3b8] mb-3">
            Gamiarc does not deploy cross-site tracking cookies or fingerprinting scripts. We do not use third-party advertising cookies that track you across different websites.
          </p>
          <p className="text-[#94a3b8]">
            You have complete autonomy over your local data. You can inspect, modify, or erase all Gamiarc game data at any time through your browser&rsquo;s Developer Tools or by selecting &ldquo;Clear Site Data&rdquo; in your browser preferences.
          </p>
        </section>

        {/* Article 4 */}
        <section className="game-card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-3 flex items-center gap-2">
            <span className="text-[#3b82f6]">4.</span> Third-Party Service Providers & Content Networks
          </h2>
          <p className="text-[#94a3b8] mb-3">
            To provide fast global loading times and smooth graphics, Gamiarc integrates with trusted enterprise infrastructure providers:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-[#94a3b8] text-xs sm:text-sm">
            <li>
              <strong className="text-white">Google Fonts & Material Symbols:</strong> High-speed typography and UI glyph delivery. Google may log connection metadata per Google&rsquo;s standard privacy policies.
            </li>
            <li>
              <strong className="text-white">Content Delivery Networks (CDNs):</strong> Optimized game asset caching for low latency across global regions.
            </li>
            <li>
              <strong className="text-white">Partner Platforms (Cortenity, Qlexia):</strong> Direct navigation links to our companion creative tools and articles.
            </li>
          </ul>
        </section>

        {/* Article 5 */}
        <section className="game-card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-3 flex items-center gap-2">
            <span className="text-[#3b82f6]">5.</span> Children&rsquo;s Privacy Protection (COPPA Compliance)
          </h2>
          <p className="text-[#94a3b8] mb-3">
            Gamiarc games (such as Ludo, Tic-Tac-Toe, and puzzles) are family-friendly and suitable for players of all ages. In strict accordance with the Children&rsquo;s Online Privacy Protection Act (&ldquo;COPPA&rdquo;), we do not knowingly request, collect, or store personally identifiable information from children under the age of 13.
          </p>
          <p className="text-[#94a3b8]">
            Because Gamiarc requires no account creation, children can safely play our browser mini-games without exposing personal identities. If a parent or guardian believes a child has inadvertently submitted contact details to us, please notify <code className="text-[#3b82f6]">contact@gamiarc.com</code> for immediate deletion.
          </p>
        </section>

        {/* Article 6 */}
        <section className="game-card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-3 flex items-center gap-2">
            <span className="text-[#3b82f6]">6.</span> GDPR & CCPA Compliance Rights
          </h2>
          <p className="text-[#94a3b8] mb-3">
            Under regulations including the General Data Protection Regulation (GDPR) and California Consumer Privacy Act (CCPA), users possess explicit rights regarding their information:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <strong className="text-white block mb-1">Right to Access & Rectify</strong>
              <p className="text-[#94a3b8]">You can verify what information we hold (e.g. email correspondence) and request corrections.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <strong className="text-white block mb-1">Right to Erasure (&ldquo;Right to be Forgotten&rdquo;)</strong>
              <p className="text-[#94a3b8]">You can request immediate expungement of any email correspondence from our support logs.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <strong className="text-white block mb-1">Non-Discrimination</strong>
              <p className="text-[#94a3b8]">We do not discriminate against users who exercise privacy rights. Games remain equally free.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <strong className="text-white block mb-1">No Sale of Personal Data</strong>
              <p className="text-[#94a3b8]">Cortenity Platforms has never sold, rented, or monetized personal user data, and never will.</p>
            </div>
          </div>
        </section>

        {/* Article 7 */}
        <section className="game-card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-3 flex items-center gap-2">
            <span className="text-[#3b82f6]">7.</span> Information Security & Encryption
          </h2>
          <p className="text-[#94a3b8]">
            We deploy multiple tiers of technical security: TLS 1.3 HTTPS encryption for all data in transit, strict Content Security Policies (CSP), HTTP Strict Transport Security (HSTS), cross-origin isolation, and defensive prototype pollution sanitization in local storage modules.
          </p>
        </section>

        {/* Article 8 */}
        <section className="game-card rounded-2xl p-6 sm:p-7 space-y-2 border-[#2563eb]/25">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <span className="text-[#3b82f6]">8.</span> Data Protection Officer & Contact Inquiries
          </h2>
          <p className="text-[#94a3b8] text-sm leading-relaxed">
            For inquiries regarding our privacy architecture, data rights requests, or regulatory compliance:
          </p>
          <div className="pt-2 text-sm">
            <p className="text-white font-semibold">
              Legal & Privacy Compliance Desk: <a href="mailto:contact@gamiarc.com" className="text-[#3b82f6] hover:underline">contact@gamiarc.com</a>
            </p>
            <p className="text-[#94a3b8] text-xs mt-1">
              Organization: Cortenity Platforms &bull; Founder: Subhra Prakash Mohanty (AI Artz) &bull; Website: <a href="https://cortenity.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">cortenity.com</a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
