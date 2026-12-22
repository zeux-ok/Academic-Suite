import { useEffect } from 'react';
import { X, Mail, ShieldCheck, BookOpen } from 'lucide-react';
import type { LegalModalType } from '../types/tools';

interface LegalModalProps {
  activeModal: LegalModalType;
  onClose: () => void;
}

export function LegalModal({ activeModal, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!activeModal) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeModal, onClose]);

  if (!activeModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl p-6 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            {activeModal === 'about' && (
              <BookOpen className="w-5 h-5 text-blue-700 shrink-0" />
            )}
            {activeModal === 'privacy' && (
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            )}
            {activeModal === 'contact' && (
              <Mail className="w-5 h-5 text-blue-700 shrink-0" />
            )}
            <h2
              id="legal-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {activeModal === 'about' && 'About CampusToolKit'}
              {activeModal === 'privacy' && 'Privacy Policy'}
              {activeModal === 'contact' && 'Contact Us'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600">
          {activeModal === 'about' && (
            <>
              <p>
                <strong className="text-slate-900">CampusToolKit</strong> is a
                free, fast, mobile-first academic utility suite built
                specifically for Indian college and university students.
              </p>
              <p>
                Whether you need to protect your 75% attendance requirement,
                convert MAKAUT, Calcutta University, WBSU, Burdwan, CBSE, VTU,
                or Mumbai University CGPA to percentage, compress handwritten
                assignment photos under strict portal limits, predict your
                target graduation CGPA, or stay consistent with a 2027 exam
                countdown timer—every tool works instantly with zero sign-up.
              </p>
              <p>
                All calculations and PDF conversions execute entirely in your
                browser for speed, reliability on mobile data, and complete
                academic privacy.
              </p>
            </>
          )}

          {activeModal === 'privacy' && (
            <>
              <p>
                <strong className="text-slate-900">
                  100% Local Browser Processing — Zero Server Uploads:
                </strong>{' '}
                CampusToolKit does not operate a backend server that collects,
                stores, or processes your academic inputs or files.
              </p>
              <p>
                When you use the Image-to-PDF Maker &amp; Compressor, your
                handwritten assignment photos are resized, compressed, and
                merged directly inside your device’s browser memory via HTML5
                Canvas and jsPDF. Your images never leave your phone or laptop.
              </p>
              <p>
                Saved data—such as your subject-wise attendance list, Pomodoro
                session count, and 2027 exam countdown entries—is stored only in
                your browser&apos;s <span className="font-mono text-xs text-slate-800">localStorage</span>.
                You can clear this data at any time by clearing your site data
                or deleting individual items inside each tool.
              </p>
              <p>
                To keep these student tools free, future updates may display
                non-intrusive advertisements from standard ad networks, which
                follow their respective privacy and cookie policies.
              </p>
            </>
          )}

          {activeModal === 'contact' && (
            <>
              <p>
                Have a formula correction for your university, spotted a bug, or
                want to suggest a new student calculator for the 2027 academic
                year? Reach out anytime.
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Founder &amp; Support Email
                </p>
                <a
                  href="mailto:techyzeuxfounder@gmail.com"
                  className="mt-1 inline-flex items-center gap-2 font-mono text-sm font-semibold text-blue-700 hover:text-blue-800 underline underline-offset-4 break-all"
                >
                  techyzeuxfounder@gmail.com
                </a>
              </div>
              <p className="text-xs text-slate-500">
                When suggesting a university CGPA conversion formula, please
                mention the official university name and include a reference to
                the rule printed on your grade card.
              </p>
            </>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors min-h-[42px]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
