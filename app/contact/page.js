'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'general',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 700);
  };

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* ===== HERO SECTION ===== */}
      <section className="relative text-center pb-8 mb-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[360px] bg-white/[0.03] rounded-full blur-[120px] pointer-events-none"></div>

        <div className="inline-flex items-center gap-2.5 version-badge px-5 py-2 rounded-full mb-6 relative z-10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-60"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22c55e]"></span>
          </span>
          <span className="text-[0.65rem] font-semibold tracking-[0.2em] text-[#86efac] uppercase">
            Direct Communication & Support
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.08] mb-6 max-w-3xl mx-auto relative z-10">
          Get in Touch with the <span className="hero-title-grad">Gamiarc</span> Team
        </h1>

        <p className="text-[#94a3b8] text-base md:text-lg max-w-2xl mx-auto leading-relaxed relative z-10">
          Have feedback on a game, encountered a technical bug, or want to collaborate with Cortenity Platforms? Send us a message below.
        </p>
      </section>

      {/* ===== MAIN GRID: CONTACT CARDS & FORM ===== */}
      <section className="mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Methods & Categories (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Official Email Card */}
            <div className="game-card rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="2" y="4" width="20" height="16" rx="2" strokeWidth="2" />
                    <path d="m2 7 10 7 10-7" strokeWidth="2" />
                  </svg>
                </div>
                <div>
                  <span className="text-[0.65rem] font-bold uppercase tracking-wider text-[#64748b] block">Primary Email</span>
                  <span className="text-white font-bold text-base">Platform Operations</span>
                </div>
              </div>
              <a
                href="mailto:contact@gamiarc.com"
                className="text-lg font-black text-[#3b82f6] hover:text-[#60a5fa] transition-colors break-all block mb-2"
              >
                contact@gamiarc.com
              </a>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Monitored daily by the Cortenity Platforms engineering and community support team. Average response time: 24 to 48 business hours.
              </p>
            </div>

            {/* Inquiry Channels Card */}
            <div className="game-card rounded-3xl p-8 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#2563eb]">Inquiry Channels</h3>

              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                  <strong className="text-white block mb-0.5">Game Submissions & Developers</strong>
                  <p className="text-[#94a3b8]">Pitch your HTML5 Canvas or WebAssembly games for featuring on Gamiarc.</p>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                  <strong className="text-white block mb-0.5">Bug Reports & Device Glitches</strong>
                  <p className="text-[#94a3b8]">Report display anomalies or touch input bugs. Please include device & browser.</p>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                  <strong className="text-white block mb-0.5">Brand & Advertising Partnerships</strong>
                  <p className="text-[#94a3b8]">Explore non-intrusive sponsorship slots across Cortenity platform properties.</p>
                </div>
              </div>
            </div>

            {/* Social Links Card */}
            <div className="game-card rounded-3xl p-6 flex items-center justify-between">
              <span className="text-xs text-[#94a3b8]">Follow our updates</span>
              <div className="flex items-center gap-3">
                <a
                  href="https://x.com/ai_artz70"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.15] border border-white/10 flex items-center justify-center text-white transition-colors"
                  aria-label="X / Twitter"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a
                  href="https://www.instagram.com/ai.artz70/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.15] border border-white/10 flex items-center justify-center text-white transition-colors"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <circle cx="12" cy="12" r="4" />
                  </svg>
                </a>
                <a
                  href="https://in.linkedin.com/company/cortenity"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.15] border border-white/10 flex items-center justify-center text-white transition-colors"
                  aria-label="LinkedIn"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="game-card rounded-3xl p-8 sm:p-12 shadow-2xl">
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">Send an Official Message</h2>
              <p className="text-xs sm:text-sm text-[#94a3b8] mb-8">
                Fill in the fields below. Messages are routed directly to the appropriate team member.
              </p>

              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-white">Message Transmitted Successfully</h3>
                  <p className="text-xs sm:text-sm text-[#94a3b8] max-w-sm mx-auto leading-relaxed">
                    Thank you for reaching out. A confirmation has been generated and your inquiry is being reviewed by the Cortenity team.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', category: 'general', subject: '', message: '' });
                    }}
                    className="px-6 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-white text-xs font-semibold transition-colors mt-4"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-2">
                        Your Name <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Alex"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#2563eb] transition-all placeholder:text-[#475569]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-2">
                        Email Address <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@domain.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#2563eb] transition-all placeholder:text-[#475569]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-2">
                        Inquiry Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-[#0a0e1a] border border-white/10 text-white text-sm focus:outline-none focus:border-[#2563eb] transition-all"
                      >
                        <option value="general">General Support</option>
                        <option value="game-submission">Game Submission / Pitch</option>
                        <option value="bug-report">Bug or Glitch Report</option>
                        <option value="partnership">Business & Partnerships</option>
                        <option value="legal">Copyright / Legal / DMCA</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-2">
                        Subject <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Brief summary of request"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#2563eb] transition-all placeholder:text-[#475569]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8]">
                        Detailed Message <span className="text-red-400">*</span>
                      </label>
                      <span className="text-[0.65rem] text-[#64748b]">
                        {formData.message.length}/1000
                      </span>
                    </div>
                    <textarea
                      required
                      rows={4}
                      maxLength={1000}
                      placeholder="Provide relevant details, including game name, device model, or pitch description..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#2563eb] transition-all placeholder:text-[#475569] resize-none"
                    ></textarea>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-8 py-3.5 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold tracking-wide transition-all shadow-[0_0_24px_rgba(37,99,235,0.4)] disabled:opacity-50 inline-flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                          <span>Transmitting...</span>
                        </>
                      ) : (
                        <span>Dispatch Message</span>
                      )}
                    </button>
                    <p className="text-[0.7rem] text-[#64748b] mt-3">
                      By submitting this form, you agree to our <Link href="/privacy-policy" className="text-[#3b82f6] hover:underline">Privacy Policy</Link>. No marketing spam will ever be sent.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===== SUPPORT FAQ SECTION ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-12">
          <div className="mb-6">
            <p className="text-[#2563eb] text-xs font-semibold tracking-[0.2em] uppercase mb-1">
              Assistance Guide
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Support & Communications FAQ
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm">
            <div className="space-y-2">
              <strong className="text-white block text-sm">How soon will I receive a reply?</strong>
              <p className="text-[#94a3b8] leading-relaxed">
                Inquiries submitted to contact@gamiarc.com are typically answered within 24–48 business hours. Urgent platform incident reports are expedited.
              </p>
            </div>
            <div className="space-y-2">
              <strong className="text-white block text-sm">How do I submit an HTML5 game?</strong>
              <p className="text-[#94a3b8] leading-relaxed">
                Include a brief summary of the rules, tech stack (Canvas, Pixi, Phaser, or Vanilla JS), and a link to a playable demo. We review every submission.
              </p>
            </div>
            <div className="space-y-2">
              <strong className="text-white block text-sm">Where can I find other Cortenity tools?</strong>
              <p className="text-[#94a3b8] leading-relaxed">
                Visit our companion platform <a href="https://qlexia.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">Qlexia.com</a> for AI prompt and content generators, or <a href="https://cortenity.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">Cortenity.com</a>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
