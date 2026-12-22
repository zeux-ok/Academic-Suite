import { useMemo, useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';

type UniversityId =
  | 'makaut'
  | 'cu'
  | 'wbsu-burdwan'
  | 'cbse-icse'
  | 'vtu-mu'
  | 'standard';

interface UniversityPreset {
  id: UniversityId;
  name: string;
  formulaLabel: string;
  note: string;
  convert: (cgpa: number, vtuVariant: 'vtu' | 'mumbai') => number;
}

const UNIVERSITY_PRESETS: UniversityPreset[] = [
  {
    id: 'makaut',
    name: 'MAKAUT (WBUT)',
    formulaLabel: '(DGPA / SGPA − 0.75) × 10',
    note: 'Official Maulana Abul Kalam Azad University of Technology conversion rule.',
    convert: (c) => (c - 0.75) * 10,
  },
  {
    id: 'cu',
    name: 'Calcutta University (CU)',
    formulaLabel: 'CGPA × 10',
    note: 'Standard CBCS rule. Includes 20-point CBCS grading scale reference table below.',
    convert: (c) => c * 10,
  },
  {
    id: 'wbsu-burdwan',
    name: 'WBSU & Burdwan University',
    formulaLabel: '(CGPA − 0.5) × 10',
    note: 'Used across West Bengal State University & Burdwan University affiliated colleges.',
    convert: (c) => (c - 0.5) * 10,
  },
  {
    id: 'cbse-icse',
    name: 'CBSE / ICSE',
    formulaLabel: 'CGPA × 9.5',
    note: 'Indicative percentage multiplier for Class 10 / 12 CGPA grade sheets.',
    convert: (c) => c * 9.5,
  },
  {
    id: 'vtu-mu',
    name: 'VTU / Mumbai University',
    formulaLabel: '(CGPA − 0.75) × 10  |  (7.1 × CGPA) + 11',
    note: 'Toggle below between VTU CBCS formula and Mumbai University 10-point formula.',
    convert: (c, variant) => (variant === 'vtu' ? (c - 0.75) * 10 : 7.1 * c + 11),
  },
  {
    id: 'standard',
    name: 'Standard 10-Point Scale',
    formulaLabel: 'CGPA × 10',
    note: 'Simple linear 10-point conversion used by many autonomous Indian colleges.',
    convert: (c) => c * 10,
  },
];

const CU_CBCS_SCALE = [
  { grade: 'O', point: '10', range: '90% – 100%', level: 'Outstanding' },
  { grade: 'A+', point: '9', range: '80% – 89%', level: 'Excellent' },
  { grade: 'A', point: '8', range: '70% – 79%', level: 'Very Good' },
  { grade: 'B+', point: '7', range: '60% – 69%', level: 'Good' },
  { grade: 'B', point: '6', range: '50% – 59%', level: 'Above Average' },
  { grade: 'C', point: '5', range: '40% – 49%', level: 'Average' },
  { grade: 'P', point: '4', range: '30% – 39%', level: 'Pass (40% in some papers)' },
  { grade: 'F', point: '0', range: 'Below threshold', level: 'Fail' },
];

interface SemEntry {
  sem: number;
  sgpa: string;
  credits: string;
}

const INITIAL_SEMS: SemEntry[] = [
  { sem: 1, sgpa: '8.10', credits: '20' },
  { sem: 2, sgpa: '8.45', credits: '20' },
  { sem: 3, sgpa: '7.95', credits: '22' },
  { sem: 4, sgpa: '8.30', credits: '22' },
  { sem: 5, sgpa: '', credits: '22' },
  { sem: 6, sgpa: '', credits: '22' },
  { sem: 7, sgpa: '', credits: '18' },
  { sem: 8, sgpa: '', credits: '16' },
];

function getDivision(percentage: number): string {
  if (percentage >= 75) return 'First Class with Distinction';
  if (percentage >= 60) return 'First Class';
  if (percentage >= 50) return 'Second Class';
  if (percentage >= 40) return 'Pass Class';
  return 'Below Pass Threshold';
}

export function CgpaCalculator() {
  const [universityId, setUniversityId] = useState<UniversityId>('makaut');
  const [vtuVariant, setVtuVariant] = useState<'vtu' | 'mumbai'>('vtu');
  const [mode, setMode] = useState<'single' | 'multi'>('single');
  const [singleCgpa, setSingleCgpa] = useState<string>('8.25');
  const [useCredits, setUseCredits] = useState<boolean>(false);
  const [semesters, setSemesters] = useState<SemEntry[]>(INITIAL_SEMS);
  const [studentName, setStudentName] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const selectedPreset = useMemo(
    () => UNIVERSITY_PRESETS.find((u) => u.id === universityId) ?? UNIVERSITY_PRESETS[0],
    [universityId]
  );

  const computed = useMemo(() => {
    let cgpa = 0;
    let filledCount = 0;
    let totalCredits = 0;

    if (mode === 'single') {
      const val = parseFloat(singleCgpa);
      cgpa = Number.isFinite(val) ? Math.max(0, Math.min(10, val)) : 0;
      filledCount = Number.isFinite(val) && singleCgpa.trim() !== '' ? 1 : 0;
    } else {
      let weightedSum = 0;
      let simpleSum = 0;
      for (const s of semesters) {
        const sgpaVal = parseFloat(s.sgpa);
        if (!Number.isFinite(sgpaVal) || s.sgpa.trim() === '') continue;
        const clampedSgpa = Math.max(0, Math.min(10, sgpaVal));
        const creditVal = Math.max(0, parseFloat(s.credits) || 0);
        filledCount += 1;
        simpleSum += clampedSgpa;
        weightedSum += clampedSgpa * creditVal;
        totalCredits += creditVal;
      }
      if (filledCount > 0) {
        cgpa = useCredits && totalCredits > 0 ? weightedSum / totalCredits : simpleSum / filledCount;
      }
    }

    const rawPct = filledCount > 0 ? selectedPreset.convert(cgpa, vtuVariant) : 0;
    const percentage = Math.max(0, Math.min(100, rawPct));

    return {
      cgpa,
      percentage,
      filledCount,
      totalCredits,
      division: filledCount > 0 ? getDivision(percentage) : '—',
    };
  }, [mode, singleCgpa, semesters, useCredits, selectedPreset, vtuVariant]);

  const activeFormulaText =
    universityId === 'vtu-mu'
      ? vtuVariant === 'vtu'
        ? '(CGPA − 0.75) × 10 [VTU]'
        : '(7.1 × CGPA) + 11 [Mumbai University]'
      : selectedPreset.formulaLabel;

  const handleSemesterChange = (
    semNumber: number,
    field: 'sgpa' | 'credits',
    value: string
  ) => {
    setSemesters((prev) =>
      prev.map((row) => (row.sem === semNumber ? { ...row, [field]: value } : row))
    );
  };

  const handleCopySummary = async () => {
    if (computed.filledCount === 0) return;
    const lines = [
      'CampusToolKit — CGPA / SGPA Conversion Summary',
      studentName.trim() ? `Student: ${studentName.trim()}` : null,
      `University / Board: ${selectedPreset.name}`,
      `Formula Applied: ${activeFormulaText}`,
      mode === 'multi'
        ? `Semesters Included: ${computed.filledCount}${
            useCredits ? ` (Total Credits: ${computed.totalCredits})` : ' (Simple Average)'
          }`
        : null,
      `CGPA / DGPA: ${computed.cgpa.toFixed(2)} / 10.00`,
      `Equivalent Percentage: ${computed.percentage.toFixed(2)}%`,
      `Division / Class: ${computed.division}`,
      `Generated: ${new Date().toLocaleDateString('en-IN')}`,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 no-print">
          <div>
            <label
              htmlFor="university-preset"
              className="block text-sm font-semibold text-slate-900 mb-2"
            >
              Select University / Board Preset
            </label>
            <select
              id="university-preset"
              value={universityId}
              onChange={(e) => setUniversityId(e.target.value as UniversityId)}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {UNIVERSITY_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name} — {preset.formulaLabel}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-500">{selectedPreset.note}</p>
          </div>

          {universityId === 'vtu-mu' && (
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Formula Variant
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => setVtuVariant('vtu')}
                  className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    vtuVariant === 'vtu'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  VTU: (CGPA − 0.75) × 10
                </button>
                <button
                  type="button"
                  onClick={() => setVtuVariant('mumbai')}
                  className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    vtuVariant === 'mumbai'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  MU: (7.1 × CGPA) + 11
                </button>
              </div>
            </div>
          )}

          {/* Mode Toggle */}
          <div>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'single'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Direct CGPA / DGPA
              </button>
              <button
                type="button"
                onClick={() => setMode('multi')}
                className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'multi'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Multi-Semester SGPA (1–8)
              </button>
            </div>
          </div>

          {mode === 'single' ? (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="single-cgpa"
                  className="block text-sm font-semibold text-slate-900 mb-1.5"
                >
                  Enter CGPA / DGPA (out of 10)
                </label>
                <input
                  id="single-cgpa"
                  type="number"
                  step="0.01"
                  min={0}
                  max={10}
                  inputMode="decimal"
                  value={singleCgpa}
                  onChange={(e) => setSingleCgpa(e.target.value)}
                  placeholder="e.g. 8.25"
                  className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-lg font-mono font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {['6.50', '7.25', '7.75', '8.25', '8.80', '9.20'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSingleCgpa(preset)}
                    className="min-h-[36px] px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-mono font-semibold text-slate-700 tabular-nums transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-900">
                  Enter Semester SGPAs (leave blank if unused)
                </span>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={useCredits}
                    onChange={(e) => setUseCredits(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  Use Credit Weights
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {semesters.map((entry) => (
                  <div
                    key={entry.sem}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 flex items-center gap-2.5"
                  >
                    <span className="text-xs font-mono font-semibold text-slate-600 w-11 shrink-0">
                      Sem {entry.sem}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      max={10}
                      inputMode="decimal"
                      aria-label={`Semester ${entry.sem} SGPA`}
                      value={entry.sgpa}
                      onChange={(e) =>
                        handleSemesterChange(entry.sem, 'sgpa', e.target.value)
                      }
                      placeholder="SGPA"
                      className="w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-mono font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                    {useCredits && (
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        inputMode="decimal"
                        aria-label={`Semester ${entry.sem} credits`}
                        value={entry.credits}
                        onChange={(e) =>
                          handleSemesterChange(entry.sem, 'credits', e.target.value)
                        }
                        placeholder="Cr"
                        className="w-16 shrink-0 min-h-[38px] rounded-lg border border-slate-300 bg-white px-2 text-xs font-mono text-slate-700 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="report-student-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Student Name (optional — shown on copied &amp; printed report)
            </label>
            <input
              id="report-student-name"
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="e.g. Ananya Chatterjee"
              className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </section>

        {/* Right Printable Result Card */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 print-only-card space-y-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {selectedPreset.name} · Conversion Result
            </p>
            {studentName.trim() && (
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {studentName.trim()}
              </p>
            )}
            <div className="mt-3 font-mono text-4xl sm:text-5xl font-semibold tracking-tight text-blue-700 tabular-nums">
              {computed.filledCount > 0 ? `${computed.percentage.toFixed(2)}%` : '—'}
            </div>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {computed.division}
            </p>
          </div>

          <dl className="divide-y divide-slate-100 border-y border-slate-100 text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-500">CGPA / DGPA</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {computed.filledCount > 0 ? `${computed.cgpa.toFixed(2)} / 10.00` : '—'}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-500">Formula Used</dt>
              <dd className="font-mono text-xs font-medium text-slate-800 text-right">
                {activeFormulaText}
              </dd>
            </div>
            {mode === 'multi' && (
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-500">Semesters Counted</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {computed.filledCount}
                  {useCredits ? ` · ${computed.totalCredits} cr` : ''}
                </dd>
              </div>
            )}
          </dl>

          {mode === 'multi' && computed.filledCount > 0 && (
            <div className="hidden print:block">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Semester Breakdown
              </p>
              <div className="grid grid-cols-4 gap-2 text-xs font-mono">
                {semesters
                  .filter((s) => s.sgpa.trim() !== '')
                  .map((s) => (
                    <div key={s.sem} className="border border-slate-200 rounded p-2">
                      <div className="text-slate-500">Sem {s.sem}</div>
                      <div className="font-semibold text-slate-900">{s.sgpa}</div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          <p className="text-xs leading-relaxed text-slate-500">
            Ready for SVMCM, NSP scholarship drafts, and internship forms. Always cross-verify with the conversion note printed on your university mark sheet.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 no-print">
            <button
              type="button"
              onClick={handleCopySummary}
              disabled={computed.filledCount === 0}
              className="min-h-[44px] px-4 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-45 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Summary Copied' : 'Copy Summary'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={computed.filledCount === 0}
              className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 disabled:opacity-45 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </section>
      </div>

      {/* Calcutta University 20-point CBCS Scale Reference */}
      {universityId === 'cu' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h3 className="text-base font-bold text-slate-900">
            Calcutta University (CU) 20-Point / 10-Point CBCS Grading Scale Reference
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Quick reference mapping letter grades, grade points, and percentage bands under CBCS.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Letter Grade</th>
                  <th className="py-2.5 px-4">Grade Point (10)</th>
                  <th className="py-2.5 px-4">Marks Range</th>
                  <th className="py-2.5 px-4">Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CU_CBCS_SCALE.map((row) => (
                  <tr key={row.grade}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-slate-900">
                      {row.grade}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-blue-700 tabular-nums">
                      {row.point}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-700 tabular-nums">
                      {row.range}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{row.level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
