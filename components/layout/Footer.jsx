import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          {/* Brand & Parent Company Details */}
          <div className="footer-brand">
            <Link href="/" className="footer-logo" style={{ gap: '0.2rem' }}>
              <Image
                src="/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp"
                alt="Gamiarc official logo by Subhra Prakash Mohanty (AI Artz) - Free Browser Games Platform"
                width={30}
                height={30}
                className="w-7 h-7 rounded-md object-contain"
              />
              <span className="footer-logo-text">GamiArc</span>
            </Link>

            <p className="footer-tagline">Simple Games. Instant Fun.</p>

            <div className="footer-contact-list">
              <a href="mailto:contact@gamiarc.com" className="footer-contact-item">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m2 7 10 7 10-7" />
                </svg>
                <span>contact@gamiarc.com</span>
              </a>

              <a
                href="https://cortenity.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-item"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
                  <path d="M9 22v-4h6v4"></path>
                  <path d="M8 6h.01"></path>
                  <path d="M16 6h.01"></path>
                  <path d="M8 10h.01"></path>
                  <path d="M16 10h.01"></path>
                  <path d="M8 14h.01"></path>
                  <path d="M16 14h.01"></path>
                </svg>
                <span>Cortenity Platforms</span>
              </a>
            </div>
          </div>

          {/* Right Link Columns */}
          <div className="footer-links">
            <div className="footer-col">
              <h3 className="footer-col-heading">QUICK LINKS</h3>
              <Link href="/">Home</Link>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact Us</Link>
              <a
                href="https://aiartrevolution.com/meet-ai-artz-and-artzlab/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Additional Work
              </a>
              <Link href="/admin">Admin Center</Link>
            </div>

            <div className="footer-col">
              <h3 className="footer-col-heading">OTHER PLATFORMS</h3>
              <a href="https://aiartrevolution.com/" target="_blank" rel="noopener noreferrer">
                AI Art Revolution
              </a>
              <a href="https://bestoftrend.com/" target="_blank" rel="noopener noreferrer">
                Best of Trend
              </a>
              <a href="https://qlexia.com/" target="_blank" rel="noopener noreferrer">
                Qlexia
              </a>
            </div>

            <div className="footer-col">
              <h3 className="footer-col-heading">TRY OUR AI TOOLS</h3>
              <a
                href="https://qlexia.com/ai-tools/realistic-ai-photography-prompt-generator/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Realistic AI Photography
              </a>
              <a
                href="https://qlexia.com/ai-tools/ai-social-media-post-generator/"
                target="_blank"
                rel="noopener noreferrer"
              >
                AI Post Generator
              </a>
              <a
                href="https://qlexia.com/ai-tools/"
                target="_blank"
                rel="noopener noreferrer"
              >
                All Tools
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p className="footer-copy">&copy; 2026 GamiArc. All rights reserved.</p>

          <div className="footer-legal-links">
            <Link href="/privacy-policy" className="footer-legal-link">
              Privacy Policy
            </Link>
            <span className="footer-legal-sep" aria-hidden="true">
              &middot;
            </span>
            <Link href="/terms-of-service" className="footer-legal-link">
              Terms of Service
            </Link>
          </div>

          <div className="footer-social">
            <a
              href="https://www.facebook.com/people/AI-Artz/100095373164605/?mibextid=ZbWKwL"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link"
              aria-label="Facebook"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/ai.artz70/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link"
              aria-label="Instagram"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://x.com/ai_artz70"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link"
              aria-label="X (Twitter)"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://in.linkedin.com/company/cortenity"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link"
              aria-label="LinkedIn"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
