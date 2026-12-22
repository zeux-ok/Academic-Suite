import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';

interface SubjectEntry {
  id: string;
  name: string;
  present: number;
  total: number;
  target: number;
}

const TARGET_PRESETS = [65, 70, 75, 80, 85];
const SUBJECTS_STORAGE_KEY = 'campustoolkit_attendance_subjects_v1';

const SAMPLE_SUBJECTS: SubjectEntry[] = [
  { id: 'sample-ds', name: 'Data Structures & Algorithms', present: 28, total: 34, target: 75 },
  { id: 'sample-phy', name: 'Engineering Physics Lab', present: 9, total: 14, target: 75 },
];

interface AttendanceMetrics {
  percentage: number;
  isSafe: boolean;
  safeBunks: number;
  classesNeeded: number;
  daysApprox: number;
}

function calculateAttendance(
  present: number,
  total: number,
  target: number,
  classesPerDay: number
): AttendanceMetrics {
  if (total <= 0) {
    return { percentage: 0, isSafe: false, safeBunks: 0, classesNeeded: 0, daysApprox: 0 };
  }
  const safePresent = Math.max(0, Math.min(present, total));
  const percentage = (safePresent / total) * 100;
  const perDay = Math.max(1, classesPerDay);
  const isSafe = percentage + 1e-9 >= target;

  if (isSafe) {
    const rawBunks = Math.floor((safePresent * 100 - target * total) / target);
    const safeBunks = Math.max(0, rawBunks);
    return {
      percentage,
      isSafe: true,
      safeBunks,
      classesNeeded: 0,
      daysApprox: safeBunks / perDay,
    };
  }

  const rawNeeded = Math.ceil((target * total - safePresent * 100) / (100 - target));
  const classesNeeded = Math.max(0, rawNeeded);
  return {
    percentage,
    isSafe: false,
    safeBunks: 0,
    classesNeeded,
    daysApprox: classesNeeded / perDay,
  };
}

function formatDays(days: number): string {
  if (days <= 0) return '0 days';
  const rounded = Math.round(days * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} ${
    rounded === 1 ? 'day' : 'days'
  }`;
}

export function AttendanceCalculator() {
  const [target, setTarget] = useState<number>(75);
  const [presentInput, setPresentInput] = useState<string>('32');
  const [totalInput, setTotalInput] = useState<string>('40');
  const [classesPerDayInput, setClassesPerDayInput] = useState<string>('5');
  const [simulateBunkTomorrow, setSimulateBunkTomorrow] = useState<boolean>(false);

  const [subjects, setSubjects] = useState<SubjectEntry[]>(() => {
    try {
      const saved = localStorage.getItem(SUBJECTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectPresent, setNewSubjectPresent] = useState('0');
  const [newSubjectTotal, setNewSubjectTotal] = useState('0');
  const [subjectError, setSubjectError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(SUBJECTS_STORAGE_KEY, JSON.stringify(subjects));
    } catch {
      // Ignore storage errors
    }
  }, [subjects]);

  const present = Math.max(0, parseInt(presentInput, 10) || 0);
  const total = Math.max(0, parseInt(totalInput, 10) || 0);
  const classesPerDay = Math.max(1, Math.min(12, parseInt(classesPerDayInput, 10) || 5));

  const isInvalidRatio = present > total;

  const baseMetrics = useMemo(
    () => calculateAttendance(present, total, target, classesPerDay),
    [present, total, target, classesPerDay]
  );

  const activeMetrics = useMemo(() => {
    if (!simulateBunkTomorrow || total <= 0 || isInvalidRatio) return baseMetrics;
    return calculateAttendance(present, total + classesPerDay, target, classesPerDay);
  }, [simulateBunkTomorrow, present, total, classesPerDay, target, baseMetrics, isInvalidRatio]);

  const percentageDelta = activeMetrics.percentage - baseMetrics.percentage;

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSubjectName.trim();
    if (!trimmed) {
      setSubjectError('Enter a subject or lab name.');
      return;
    }
    const p = Math.max(0, parseInt(newSubjectPresent, 10) || 0);
    const t = Math.max(0, parseInt(newSubjectTotal, 10) || 0);
    if (p > t) {
      setSubjectError('Present classes cannot exceed total classes held.');
      return;
    }
    setSubjectError('');
    const next: SubjectEntry = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      present: p,
      total: t,
      target,
    };
    setSubjects((prev) => [...prev, next]);
    setNewSubjectName('');
    setNewSubjectPresent('0');
    setNewSubjectTotal('0');
  };

  const updateSubject = (id: string, deltaPresent: number, deltaTotal: number) => {
    setSubjects((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextTotal = Math.max(0, item.total + deltaTotal);
        const nextPresent = Math.max(0, Math.min(nextTotal, item.present + deltaPresent));
        return { ...item, present: nextPresent, total: nextTotal };
      })
    );
  };

  const deleteSubject = (id: string) => {
    setSubjects((prev) => prev.filter((item) => item.id !== id));
  };

  const progressWidth = Math.max(0, Math.min(100, activeMetrics.percentage));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Controls Column */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <label className="text-sm font-semibold text-slate-900">
                Target Attendance Percentage
              </label>
              <span className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                {target}% min
              </span>
            </div>
            <div
              className="grid grid-cols-5 gap-1.5 p-1 rounded-xl bg-slate-100"
              role="group"
              aria-label="Target attendance percentage"
            >
              {TARGET_PRESETS.map((val) => {
                const active = target === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTarget(val)}
                    className={`min-h-[40px] rounded-lg text-sm font-semibold font-mono tabular-nums transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {val}%
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="att-present"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                Classes Attended (Present)
              </label>
              <input
                id="att-present"
                type="number"
                min={0}
                inputMode="numeric"
                value={presentInput}
                onChange={(e) => setPresentInput(e.target.value)}
                className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-mono font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                placeholder="e.g. 32"
              />
            </div>

            <div>
              <label
                htmlFor="att-total"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                Total Classes Held
              </label>
              <input
                id="att-total"
                type="number"
                min={0}
                inputMode="numeric"
                value={totalInput}
                onChange={(e) => setTotalInput(e.target.value)}
                className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-mono font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                placeholder="e.g. 40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label
                htmlFor="att-per-day"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                Classes per Day
              </label>
              <input
                id="att-per-day"
                type="number"
                min={1}
                max={12}
                inputMode="numeric"
                value={classesPerDayInput}
                onChange={(e) => setClassesPerDayInput(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono font-medium text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setPresentInput('32');
                setTotalInput('40');
                setClassesPerDayInput('5');
                setTarget(75);
                setSimulateBunkTomorrow(false);
              }}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Example
            </button>
          </div>

          {isInvalidRatio && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
              <span>Present classes cannot be greater than total classes held.</span>
            </div>
          )}

          <div className="mt-auto pt-3 border-t border-slate-100">
            <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[44px]">
              <div>
                <span className="text-sm font-semibold text-slate-900 block">
                  What if I bunk tomorrow?
                </span>
                <span className="text-xs text-slate-500">
                  Simulate skipping {classesPerDay} scheduled classes (+{classesPerDay} Total, +0 Present)
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={simulateBunkTomorrow}
                aria-label="What if I bunk tomorrow simulator"
                onClick={() => setSimulateBunkTomorrow((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                  simulateBunkTomorrow ? 'bg-blue-700' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    simulateBunkTomorrow ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </label>
          </div>
        </section>

        {/* Results Column */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-500">
                {simulateBunkTomorrow ? 'Simulated Tomorrow' : 'Current Attendance'}
              </span>
              {!isInvalidRatio && total > 0 && (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    activeMetrics.isSafe ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {activeMetrics.isSafe ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Above {target}% Target
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4" />
                      Below {target}% Target
                    </>
                  )}
                </span>
              )}
            </div>

            <div className="mt-2 flex items-baseline gap-3 flex-wrap">
              <div className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {total > 0 && !isInvalidRatio
                  ? `${activeMetrics.percentage.toFixed(2)}%`
                  : '—'}
              </div>
              {simulateBunkTomorrow && total > 0 && !isInvalidRatio && (
                <span className="font-mono text-sm font-medium text-red-700 tabular-nums">
                  {percentageDelta.toFixed(2)}% vs today
                </span>
              )}
            </div>

            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {total > 0 && !isInvalidRatio
                ? `${present} present / ${
                    simulateBunkTomorrow ? total + classesPerDay : total
                  } total classes`
                : 'Enter valid class counts to calculate'}
            </p>

            {/* Visual Progress Bar with Target Marker */}
            <div className="mt-6">
              <div className="relative h-3.5 w-full rounded-full bg-slate-100 overflow-visible">
                <div
                  className={`h-full rounded-full transition-transform duration-300 origin-left ${
                    total === 0 || isInvalidRatio
                      ? 'bg-slate-200'
                      : activeMetrics.isSafe
                        ? 'bg-emerald-600'
                        : 'bg-red-600'
                  }`}
                  style={{ width: `${total > 0 && !isInvalidRatio ? progressWidth : 0}%` }}
                />
                <div
                  className="absolute -top-1.5 -bottom-1.5 w-0.5 bg-slate-900"
                  style={{ left: `${target}%` }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                <span>0%</span>
                <span className="font-semibold text-slate-800">Target {target}%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          {/* Actionable Guidance Block */}
          <div
            className={`mt-6 rounded-xl border p-4 sm:p-5 ${
              total === 0 || isInvalidRatio
                ? 'border-slate-200 bg-slate-50 text-slate-600'
                : activeMetrics.isSafe
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                  : 'border-red-200 bg-red-50/70 text-red-950'
            }`}
          >
            {total === 0 || isInvalidRatio ? (
              <p className="text-sm">
                Enter your Present and Total held classes to see your safe bunk margin or exact recovery streak.
              </p>
            ) : activeMetrics.isSafe ? (
              <div className="space-y-1">
                <p className="text-base sm:text-lg font-bold leading-snug">
                  You can safely bunk{' '}
                  <span className="font-mono tabular-nums">
                    {activeMetrics.safeBunks}
                  </span>{' '}
                  {activeMetrics.safeBunks === 1 ? 'class' : 'classes'}{' '}
                  <span className="font-normal text-emerald-900/80">
                    (approx. {formatDays(activeMetrics.daysApprox)})
                  </span>
                </p>
                <p className="text-xs sm:text-sm text-emerald-900/80">
                  {activeMetrics.safeBunks === 0
                    ? `You are right at the ${target}% line. Missing the next class will drop you below ${target}%.`
                    : `Missing ${activeMetrics.safeBunks} consecutive lectures keeps you at or above ${target}%.`}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-base sm:text-lg font-bold leading-snug">
                  You must attend the next{' '}
                  <span className="font-mono tabular-nums">
                    {activeMetrics.classesNeeded}
                  </span>{' '}
                  {activeMetrics.classesNeeded === 1 ? 'class' : 'classes'} continuously{' '}
                  <span className="font-normal text-red-900/80">
                    (approx. {formatDays(activeMetrics.daysApprox)})
                  </span>{' '}
                  to hit {target}%.
                </p>
                <p className="text-xs sm:text-sm text-red-900/80">
                  After attending {activeMetrics.classesNeeded} classes in a row, your total reaches{' '}
                  {present + activeMetrics.classesNeeded}/
                  {(simulateBunkTomorrow ? total + classesPerDay : total) + activeMetrics.classesNeeded}.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Subject-Wise Tracker */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Subject-Wise Attendance Tracker
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Saved privately in your browser. Tap + Present or + Bunk after daily lectures.
            </p>
          </div>
          {subjects.length === 0 && (
            <button
              type="button"
              onClick={() => setSubjects(SAMPLE_SUBJECTS)}
              className="self-start sm:self-auto text-sm font-semibold text-blue-700 hover:text-blue-800 underline underline-offset-4 whitespace-nowrap min-h-[36px]"
            >
              Load 2 sample subjects
            </button>
          )}
        </div>

        {/* Add Subject Form */}
        <form
          onSubmit={handleAddSubject}
          className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-5">
            <label
              htmlFor="new-subject-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Subject or Lab Name
            </label>
            <input
              id="new-subject-name"
              type="text"
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              placeholder="e.g. Operating Systems, Physics Lab"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:col-span-4">
            <div>
              <label
                htmlFor="new-subject-present"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Present
              </label>
              <input
                id="new-subject-present"
                type="number"
                min={0}
                inputMode="numeric"
                value={newSubjectPresent}
                onChange={(e) => setNewSubjectPresent(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
            <div>
              <label
                htmlFor="new-subject-total"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Total
              </label>
              <input
                id="new-subject-total"
                type="number"
                min={0}
                inputMode="numeric"
                value={newSubjectTotal}
                onChange={(e) => setNewSubjectTotal(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Plus className="w-4 h-4" />
              Add Subject
            </button>
          </div>
        </form>

        {subjectError && (
          <p className="mt-2.5 text-xs font-medium text-red-700">{subjectError}</p>
        )}

        {/* Subject List */}
        {subjects.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No subjects added yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Add your theory papers and labs above to track daily attendance at {target}% target.
            </p>
          </div>
        ) : (
          <div className="mt-6 divide-y divide-slate-100 border-t border-slate-100">
            {subjects.map((subject) => {
              const stats = calculateAttendance(
                subject.present,
                subject.total,
                subject.target || target,
                1
              );
              const subTarget = subject.target || target;
              return (
                <div
                  key={subject.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-[15px] font-semibold text-slate-900 truncate">
                        {subject.name}
                      </h3>
                      <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        {subject.present}/{subject.total} · Goal {subTarget}%
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        {subject.total > 0 ? `${stats.percentage.toFixed(1)}%` : '0.0%'}
                      </span>
                      {subject.total === 0 ? (
                        <span className="text-xs text-slate-500">
                          No classes logged yet
                        </span>
                      ) : stats.isSafe ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          On Track · Safe to bunk {stats.safeBunks}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Short · Attend next {stats.classesNeeded}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => updateSubject(subject.id, 1, 1)}
                      className="min-h-[42px] px-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold hover:bg-emerald-100 transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Present
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSubject(subject.id, 0, 1)}
                      className="min-h-[42px] px-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-semibold hover:bg-red-100 transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Bunk
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSubject(subject.id, -1, -1)}
                      disabled={subject.present <= 0 || subject.total <= 0}
                      title="Undo 1 present class"
                      aria-label={`Undo 1 present class for ${subject.name}`}
                      className="min-h-[42px] min-w-[42px] rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 transition-colors inline-flex items-center justify-center"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSubject(subject.id)}
                      title="Delete subject"
                      aria-label={`Delete ${subject.name}`}
                      className="min-h-[42px] min-w-[42px] rounded-lg border border-slate-200 text-slate-500 hover:text-red-700 hover:border-red-200 hover:bg-red-50 transition-colors inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
