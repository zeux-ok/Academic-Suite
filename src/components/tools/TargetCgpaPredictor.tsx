import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export function TargetCgpaPredictor() {
  const [unitMode, setUnitMode] = useState<'semesters' | 'credits'>('semesters');
  const [currentCgpaInput, setCurrentCgpaInput] = useState<string>('7.40');
  const [completedInput, setCompletedInput] = useState<string>('4');
  const [remainingInput, setRemainingInput] = useState<string>('4');
  const [targetCgpaInput, setTargetCgpaInput] = useState<string>('8.00');

  const currentCgpa = Math.max(0, Math.min(10, parseFloat(currentCgpaInput) || 0));
  const completed = Math.max(0, parseFloat(completedInput) || 0);
  const remaining = Math.max(0, parseFloat(remainingInput) || 0);
  const targetCgpa = Math.max(0, Math.min(10, parseFloat(targetCgpaInput) || 0));

  const prediction = useMemo(() => {
    const totalUnits = completed + remaining;
    if (remaining <= 0 || totalUnits <= 0) {
      return { valid: false, requiredSgpa: 0, maxPossible: currentCgpa, status: 'invalid' as const };
    }

    const requiredSgpa = (targetCgpa * totalUnits - currentCgpa * completed) / remaining;
    const maxPossible = (currentCgpa * completed + 10 * remaining) / totalUnits;

    let status: 'already-met' | 'achievable' | 'challenging' | 'impossible' = 'achievable';
    if (requiredSgpa <= 0) status = 'already-met';
    else if (requiredSgpa > 10.0001) status = 'impossible';
    else if (requiredSgpa > 9.0) status = 'challenging';

    return { valid: true, requiredSgpa, maxPossible, status };
  }, [currentCgpa, completed, remaining, targetCgpa]);

  const unitLabel = unitMode === 'semesters' ? 'Semesters' : 'Credits';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div>
          <span className="block text-sm font-semibold text-slate-900 mb-2">
            Calculation Basis
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => {
                if (unitMode === 'semesters') return;
                setUnitMode('semesters');
                setCompletedInput('4');
                setRemainingInput('4');
              }}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                unitMode === 'semesters'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              By Semesters
            </button>
            <button
              type="button"
              onClick={() => {
                if (unitMode === 'credits') return;
                setUnitMode('credits');
                setCompletedInput('84');
                setRemainingInput('76');
              }}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                unitMode === 'credits'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              By Credits (CBCS)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="pred-current"
              className="block text-sm font-semibold text-slate-900 mb-1.5"
            >
              Current CGPA
            </label>
            <input
              id="pred-current"
              type="number"
              step="0.01"
              min={0}
              max={10}
              inputMode="decimal"
              value={currentCgpaInput}
              onChange={(e) => setCurrentCgpaInput(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-mono font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="pred-target"
              className="block text-sm font-semibold text-slate-900 mb-1.5"
            >
              Desired Target CGPA
            </label>
            <input
              id="pred-target"
              type="number"
              step="0.01"
              min={0}
              max={10}
              inputMode="decimal"
              value={targetCgpaInput}
              onChange={(e) => setTargetCgpaInput(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-mono font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {['7.00', '7.50', '8.00', '8.50', '9.00'].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setTargetCgpaInput(val)}
              className="min-h-[34px] px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-mono font-semibold text-slate-700 tabular-nums"
            >
              Goal {val}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="pred-completed"
              className="block text-sm font-semibold text-slate-900 mb-1.5"
            >
              Completed {unitLabel}
            </label>
            <input
              id="pred-completed"
              type="number"
              step={unitMode === 'semesters' ? '1' : '0.5'}
              min={0}
              inputMode="decimal"
              value={completedInput}
              onChange={(e) => setCompletedInput(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-mono font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label
              htmlFor="pred-remaining"
              className="block text-sm font-semibold text-slate-900 mb-1.5"
            >
              Remaining {unitLabel}
            </label>
            <input
              id="pred-remaining"
              type="number"
              step={unitMode === 'semesters' ? '1' : '0.5'}
              min={0}
              inputMode="decimal"
              value={remainingInput}
              onChange={(e) => setRemainingInput(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-mono font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>
      </section>

      <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-6">
        <div>
          <p className="text-sm font-medium text-slate-500">
            Required Average SGPA per Remaining {unitMode === 'semesters' ? 'Semester' : 'Credit'}
          </p>
          <div
            className={`mt-2 font-mono text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums ${
              !prediction.valid
                ? 'text-slate-400'
                : prediction.status === 'impossible'
                  ? 'text-red-700'
                  : prediction.status === 'challenging'
                    ? 'text-amber-700'
                    : 'text-blue-700'
            }`}
          >
            {prediction.valid
              ? prediction.status === 'already-met'
                ? 'Target Met'
                : `${prediction.requiredSgpa.toFixed(2)}`
              : '—'}
          </div>
          <p className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
            Maximum possible final CGPA: {prediction.maxPossible.toFixed(2)} / 10.00
          </p>

          {/* Scale Visualizer */}
          <div className="mt-6 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                <span>Current CGPA</span>
                <span className="font-mono tabular-nums">{currentCgpa.toFixed(2)} / 10</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-slate-400"
                  style={{ width: `${Math.min(100, currentCgpa * 10)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                <span>Target CGPA</span>
                <span className="font-mono tabular-nums">{targetCgpa.toFixed(2)} / 10</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    prediction.status === 'impossible' ? 'bg-red-600' : 'bg-blue-700'
                  }`}
                  style={{ width: `${Math.min(100, targetCgpa * 10)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                <span>Max Achievable CGPA (scoring 10.00 ahead)</span>
                <span className="font-mono tabular-nums">
                  {prediction.maxPossible.toFixed(2)} / 10
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600"
                  style={{ width: `${Math.min(100, prediction.maxPossible * 10)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Status Alert */}
        <div
          className={`rounded-xl border p-4 text-sm flex items-start gap-2.5 ${
            !prediction.valid
              ? 'border-slate-200 bg-slate-50 text-slate-600'
              : prediction.status === 'impossible'
                ? 'border-red-200 bg-red-50 text-red-900'
                : prediction.status === 'challenging'
                  ? 'border-amber-200 bg-amber-50 text-amber-950'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-950'
          }`}
        >
          {!prediction.valid ? (
            <>
              <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              <span>Enter at least 1 remaining semester or credit to calculate required SGPA.</span>
            </>
          ) : prediction.status === 'impossible' ? (
            <>
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <span>
                <strong>Not mathematically achievable.</strong> Reaching {targetCgpa.toFixed(2)} requires{' '}
                <span className="font-mono font-semibold">{prediction.requiredSgpa.toFixed(2)}</span> SGPA (above 10.00). Your highest realistic graduation CGPA is{' '}
                <span className="font-mono font-semibold">{prediction.maxPossible.toFixed(2)}</span>.
              </span>
            </>
          ) : prediction.status === 'challenging' ? (
            <>
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Achievable, but demanding.</strong> You need an average of{' '}
                <span className="font-mono font-semibold">{prediction.requiredSgpa.toFixed(2)}</span> SGPA across your remaining {remaining} {unitLabel.toLowerCase()}. Focus heavily on high-credit papers and labs.
              </span>
            </>
          ) : prediction.status === 'already-met' ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Already secured.</strong> Even a minimum passing average keeps you above {targetCgpa.toFixed(2)} CGPA.
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Achievable target.</strong> Score an average of{' '}
                <span className="font-mono font-semibold">{prediction.requiredSgpa.toFixed(2)}</span> SGPA over the next {remaining} {unitLabel.toLowerCase()} to graduate with {targetCgpa.toFixed(2)} CGPA.
              </span>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
