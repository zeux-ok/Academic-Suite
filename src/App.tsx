import { useEffect, useState } from 'react';
import { BrandLogo } from './components/BrandLogo';
import { LegalModal } from './components/LegalModal';
import { SeoGuideSection } from './components/SeoGuideSection';
import { AttendanceCalculator } from './components/tools/AttendanceCalculator';
import { CgpaCalculator } from './components/tools/CgpaCalculator';
import { ImageToPdfMaker } from './components/tools/ImageToPdfMaker';
import { StudyTimer } from './components/tools/StudyTimer';
import { TargetCgpaPredictor } from './components/tools/TargetCgpaPredictor';
import {
  BASE_SITE_URL,
  TOOL_ITEMS,
  TOOL_SEO_CONTENT,
  getToolBySlug,
} from './data/seoContent';
import type { LegalModalType, ToolSlug } from './types/tools';

function readInitialRoute(): { slug: ToolSlug; hasExplicitParam: boolean } {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('tool');
  const matched = TOOL_ITEMS.find((item) => item.slug === raw);
  if (matched) {
    return { slug: matched.slug, hasExplicitParam: true };
  }
  return { slug: 'attendance', hasExplicitParam: false };
}

function setMetaTag(selector: string, attribute: string, value: string) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    if (selector.includes('property=')) {
      const prop = selector.match(/property="([^"]+)"/)?.[1];
      if (prop) el.setAttribute('property', prop);
    } else if (selector.includes('name=')) {
      const name = selector.match(/name="([^"]+)"/)?.[1];
      if (name) el.setAttribute('name', name);
    }
    document.head.appendChild(el);
  }
  el.setAttribute(attribute, value);
}

export default function App() {
  const [route, setRoute] = useState<{ slug: ToolSlug; hasExplicitParam: boolean }>(() =>
    readInitialRoute()
  );
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  const activeTool = getToolBySlug(route.slug);
  const activeSeo = TOOL_SEO_CONTENT[route.slug];

  useEffect(() => {
    const onPopState = () => {
      setRoute(readInitialRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Synchronize document title, meta tags, canonical URL, and FAQPage JSON-LD
  useEffect(() => {
    const canonicalUrl = route.hasExplicitParam
      ? `${BASE_SITE_URL}?tool=${route.slug}`
      : BASE_SITE_URL;

    document.title = activeTool.metaTitle;
    setMetaTag('meta[name="description"]', 'content', activeTool.metaDescription);
    setMetaTag('meta[property="og:title"]', 'content', activeTool.metaTitle);
    setMetaTag('meta[property="og:description"]', 'content', activeTool.metaDescription);
    setMetaTag('meta[property="og:url"]', 'content', canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'content', activeTool.metaTitle);
    setMetaTag('meta[name="twitter:description"]', 'content', activeTool.metaDescription);

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    const faqJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: activeSeo.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    };

    let scriptEl = document.getElementById('faq-jsonld') as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      scriptEl.id = 'faq-jsonld';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(faqJsonLd);
  }, [route.slug, route.hasExplicitParam, activeTool, activeSeo]);

  const navigateToTool = (slug: ToolSlug, event?: React.MouseEvent<HTMLAnchorElement>) => {
    if (event) {
      // Allow Ctrl/Cmd/Shift new-tab clicks naturally
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
        return;
      }
      event.preventDefault();
    }
    const nextUrl = `${window.location.pathname}?tool=${slug}`;
    if (window.location.search !== `?tool=${slug}`) {
      window.history.pushState({ tool: slug }, '', nextUrl);
    }
    setRoute({ slug, hasExplicitParam: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    if (window.location.search !== '') {
      window.history.pushState({}, '', window.location.pathname);
    }
    setRoute({ slug: 'attendance', hasExplicitParam: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#0F172A]">
      {/* Top Navigation Header (3-zone on desktop, compact single row on mobile) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Mark */}
          <a
            href="/"
            onClick={navigateHome}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
          >
            <BrandLogo className="w-8 h-8 shrink-0" />
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
              CampusToolKit
            </span>
          </a>

          {/* Zone 2: Desktop Single-Tap Tool Switcher */}
          <nav
            aria-label="Academic tools"
            className="hidden lg:flex items-center gap-6"
          >
            {TOOL_ITEMS.map((item) => {
              const active = route.slug === item.slug;
              return (
                <a
                  key={item.slug}
                  href={`?tool=${item.slug}`}
                  onClick={(e) => navigateToTool(item.slug, e)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
                    active
                      ? 'border-blue-700 text-blue-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.shortLabel}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Clean Action */}
          <a
            href="#reference-guide"
            className="min-h-[38px] px-3.5 rounded-lg border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Formulas &amp; FAQ
          </a>
        </div>
      </header>

      {/* Mobile / Tablet Single-Tap Tool Bar (non-sticky so viewport stays open) */}
      <nav
        aria-label="Switch academic tool"
        className="lg:hidden bg-white border-b border-slate-200 no-print"
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 py-2 min-w-max">
            {TOOL_ITEMS.map((item) => {
              const active = route.slug === item.slug;
              return (
                <a
                  key={item.slug}
                  href={`?tool=${item.slug}`}
                  onClick={(e) => navigateToTool(item.slug, e)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[40px] px-3.5 rounded-lg text-sm font-semibold inline-flex items-center whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {item.shortLabel}
                </a>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
        {/* Ad Slot Placeholder (hidden by default for zero CLS) */}
        <div
          className="hidden mb-6 min-h-[90px] w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-400 no-print"
          data-ad-slot="top-leaderboard"
          aria-hidden="true"
        />

        {/* Tool Header */}
        <div className="max-w-3xl mb-6 sm:mb-8">
          <p className="text-xs font-medium text-slate-500">
            100% Client-Side · Zero Server Uploads · 2027 Edition
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            {activeTool.headline}
          </h1>
          <p className="mt-2.5 text-[15px] sm:text-base leading-relaxed text-slate-600">
            {activeTool.subheading}
          </p>
        </div>

        {/* Active Tool Workbench */}
        <div>
          {route.slug === 'attendance' && <AttendanceCalculator />}
          {route.slug === 'cgpa' && <CgpaCalculator />}
          {route.slug === 'image-to-pdf' && <ImageToPdfMaker />}
          {route.slug === 'target-cgpa' && <TargetCgpaPredictor />}
          {route.slug === 'study-timer' && <StudyTimer />}
        </div>

        {/* Ad Slot Placeholder (hidden by default for zero CLS) */}
        <div
          className="hidden mt-10 min-h-[250px] w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-400 no-print"
          data-ad-slot="mid-in-article"
          aria-hidden="true"
        />

        {/* Dynamic 300-Word SEO Guide, Formula Table, Steps & FAQ Accordion */}
        <div id="reference-guide">
          <SeoGuideSection content={activeSeo} />
        </div>
      </main>

      {/* Footer Ad Slot Placeholder (hidden by default for zero CLS) */}
      <div
        className="hidden max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 min-h-[90px] w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-400 no-print"
        data-ad-slot="footer-banner"
        aria-hidden="true"
      />

      {/* Crawler-Friendly Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-2.5">
                <BrandLogo className="w-7 h-7" />
                <span className="font-display text-base font-extrabold tracking-tight text-slate-900">
                  CampusToolKit
                </span>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 max-w-sm">
                75% Attendance, SGPA Converter &amp; Assignment PDF Tools for Indian Students. Built for instant mobile speed and private local browser processing.
              </p>
            </div>

            <div className="md:col-span-4">
              <h2 className="text-xs font-semibold text-slate-900">
                Academic Tools
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {TOOL_ITEMS.map((item) => (
                  <li key={item.slug}>
                    <a
                      href={`?tool=${item.slug}`}
                      onClick={(e) => navigateToTool(item.slug, e)}
                      className="text-slate-600 hover:text-blue-700 hover:underline underline-offset-4 transition-colors"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h2 className="text-xs font-semibold text-slate-900">
                Platform &amp; Legal
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal('about')}
                    className="text-slate-600 hover:text-blue-700 hover:underline underline-offset-4 transition-colors"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="text-slate-600 hover:text-blue-700 hover:underline underline-offset-4 transition-colors"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal('contact')}
                    className="text-slate-600 hover:text-blue-700 hover:underline underline-offset-4 transition-colors"
                  >
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <span>© 2027 CampusToolKit. All calculations run locally in your browser.</span>
            <span>techyzeuxfounder@gmail.com</span>
          </div>
        </div>
      </footer>

      <LegalModal activeModal={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
