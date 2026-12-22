import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ToolSeoContent } from '../types/tools';

interface SeoGuideSectionProps {
  content: ToolSeoContent;
}

export function SeoGuideSection({ content }: SeoGuideSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <article className="mt-12 border-t border-slate-200 pt-10 no-print">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-slate-500">
          Student Reference Guide · Updated for 2027
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          {content.guideTitle}
        </h2>
        <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-slate-600">
          {content.introParagraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7">
          <h3 className="text-lg font-semibold text-slate-900">
            {content.formulaTitle}
          </h3>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Rule / Preset</th>
                  <th className="py-3 px-4">Formula / Range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {content.formulas.map((row) => (
                  <tr key={row.label} className="align-top">
                    <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {row.label}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono text-xs sm:text-[13px] font-medium text-blue-700 tabular-nums">
                        {row.formula}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{row.note}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5">
          <h3 className="text-lg font-semibold text-slate-900">
            {content.stepsTitle}
          </h3>
          <ol className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            {content.steps.map((step, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-slate-700">
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums pt-0.5 shrink-0 w-5">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="mt-10 max-w-3xl">
        <h3 className="text-lg font-semibold text-slate-900">
          Frequently Asked Questions
        </h3>
        <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {content.faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-[15px] font-semibold text-slate-900 hover:bg-slate-50/70 transition-colors min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-blue-700' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
}
