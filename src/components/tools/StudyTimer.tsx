import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface ExamItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
}

interface TimerPreset {
  id: '25-5' | '50-10' | '15-3';
  label: string;
  focusMin: number;
  breakMin: number;
}

const PRESETS: TimerPreset[] = [
  { id: '25-5', label: '25 / 5 Pomodoro', focusMin: 25, breakMin: 5 },
  { id: '50-10', label: '50 / 10 Deep Work', focusMin: 50, breakMin: 10 },
  { id: '15-3', label: '15 / 3 Quick Sprint', focusMin: 15, breakMin: 3 },
];

const EXAMS_STORAGE_KEY = 'campustoolkit_exams_2027_v1';
const SESSIONS_STORAGE_KEY = 'campustoolkit_pomodoro_sessions_v1';

const SAMPLE_EXAMS: ExamItem[] = [
  { id: 'sample-sem', title: 'Even Semester Finals 2027', date: '2027-05-18' },
  { id: 'sample-gate', title: 'GATE / Entrance Prep Milestone', date: '2027-02-07' },
];

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5 E5 G5 soft triad
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.16;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.8);
    });
  } catch {
    // Audio playback blocked or unavailable
  }
}

function getDaysRemaining(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function StudyTimer() {
  const [presetId, setPresetId] = useState<TimerPreset['id']>('25-5');
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const phaseDurationSec =
    (phase === 'focus' ? activePreset.focusMin : activePreset.breakMin) * 60;

  const [secondsLeft, setSecondsLeft] = useState<number>(activePreset.focusMin * 60);
  const endTimeRef = useRef<number | null>(null);

  const [completedSessions, setCompletedSessions] = useState<number>(() => {
    try {
      const saved = parseInt(localStorage.getItem(SESSIONS_STORAGE_KEY) || '0', 10);
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });

  const [exams, setExams] = useState<ExamItem[]>(() => {
    try {
      const saved = localStorage.getItem(EXAMS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return SAMPLE_EXAMS;
  });

  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamDate, setNewExamDate] = useState('2027-05-15');
  const [examError, setExamError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(EXAMS_STORAGE_KEY, JSON.stringify(exams));
    } catch {
      // Ignore storage errors
    }
  }, [exams]);

  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, String(completedSessions));
    } catch {
      // Ignore storage errors
    }
  }, [completedSessions]);

  useEffect(() => {
    if (!isRunning) return;
    endTimeRef.current = Date.now() + secondsLeft * 1000;

    const timer = window.setInterval(() => {
      if (endTimeRef.current === null) return;
      const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        window.clearInterval(timer);
        setIsRunning(false);
        endTimeRef.current = null;
        if (!muted) playChime();
        if (phase === 'focus') {
          setCompletedSessions((s) => s + 1);
          setPhase('break');
          setSecondsLeft(activePreset.breakMin * 60);
        } else {
          setPhase('focus');
          setSecondsLeft(activePreset.focusMin * 60);
        }
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [isRunning, phase, activePreset, muted]);

  const handleSwitchPreset = (id: TimerPreset['id']) => {
    const next = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
    setIsRunning(false);
    endTimeRef.current = null;
    setPresetId(id);
    setPhase('focus');
    setSecondsLeft(next.focusMin * 60);
  };

  const handleSwitchPhase = (nextPhase: 'focus' | 'break') => {
    setIsRunning(false);
    endTimeRef.current = null;
    setPhase(nextPhase);
    setSecondsLeft(
      (nextPhase === 'focus' ? activePreset.focusMin : activePreset.breakMin) * 60
    );
  };

  const handleReset = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsLeft(phaseDurationSec);
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newExamTitle.trim();
    if (!title) {
      setExamError('Enter an exam or subject name.');
      return;
    }
    if (!newExamDate) {
      setExamError('Select a target exam date.');
      return;
    }
    setExamError('');
    setExams((prev) =>
      [...prev, { id: `ex-${Date.now()}`, title, date: newExamDate }].sort((a, b) =>
        a.date.localeCompare(b.date)
      )
    );
    setNewExamTitle('');
  };

  const removeExam = (id: string) => {
    setExams((prev) => prev.filter((item) => item.id !== id));
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progress = phaseDurationSec > 0 ? 1 - secondsLeft / phaseDurationSec : 0;
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.max(0, Math.min(1, progress)));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Pomodoro Timer Card */}
      <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col items-center">
        <div className="w-full flex items-center justify-between gap-3">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => handleSwitchPhase('focus')}
              className={`min-h-[36px] px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                phase === 'focus'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Focus
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPhase('break')}
              className={`min-h-[36px] px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                phase === 'break'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Break
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute completion chime' : 'Mute completion chime'}
            title={muted ? 'Unmute chime' : 'Mute chime'}
            className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 inline-flex items-center justify-center"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Circular SVG Ring */}
        <div className="relative mt-6 flex items-center justify-center w-56 h-56">
          <svg className="w-56 h-56 -rotate-90" viewBox="0 0 220 220" aria-hidden="true">
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="10"
            />
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke={phase === 'focus' ? '#1D4ED8' : '#059669'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-200"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs font-medium text-slate-500">
              {phase === 'focus' ? 'Focus Session' : 'Short Break'}
            </span>
            <span
              className="mt-1 font-mono text-5xl font-semibold tracking-tight text-slate-900 tabular-nums"
              aria-live="polite"
            >
              {formattedTime}
            </span>
            <span className="mt-2 text-xs font-mono text-slate-500 tabular-nums">
              {completedSessions} completed
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 w-full max-w-xs">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className={`flex-1 min-h-[48px] rounded-xl text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 ${
              phase === 'focus'
                ? 'bg-blue-700 hover:bg-blue-800'
                : 'bg-emerald-700 hover:bg-emerald-800'
            }`}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'Pause' : 'Start Timer'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset timer"
            className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 inline-flex items-center justify-center"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 w-full flex flex-wrap justify-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSwitchPreset(preset.id)}
              className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                presetId === preset.id
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={playChime}
          className="mt-3 text-xs font-medium text-slate-500 hover:text-blue-700 underline underline-offset-4"
        >
          Test audio chime
        </button>
      </section>

      {/* 2027 Exam Countdown Tracker */}
      <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            2027 Exam Countdown Tracker
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Track upcoming university exams, practicals, and entrance tests—saved in localStorage.
          </p>
        </div>

        <form onSubmit={handleAddExam} className="space-y-3">
          <div>
            <label
              htmlFor="exam-title"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Exam / Milestone Name
            </label>
            <input
              id="exam-title"
              type="text"
              value={newExamTitle}
              onChange={(e) => setNewExamTitle(e.target.value)}
              placeholder="e.g. DSA End-Semester Exam"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label
                htmlFor="exam-date"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Exam Date
              </label>
              <input
                id="exam-date"
                type="date"
                value={newExamDate}
                onChange={(e) => setNewExamDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
            <button
              type="submit"
              className="sm:self-end min-h-[44px] px-5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Exam
            </button>
          </div>
          {examError && (
            <p className="text-xs font-medium text-red-700">{examError}</p>
          )}
        </form>

        {exams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm text-slate-600">No upcoming exams tracked yet.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {exams.map((exam) => {
              const days = getDaysRemaining(exam.date);
              const formattedDate = new Date(`${exam.date}T00:00:00`).toLocaleDateString(
                'en-IN',
                { day: 'numeric', month: 'short', year: 'numeric' }
              );
              return (
                <li key={exam.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-slate-900 truncate">
                      {exam.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 inline-flex items-center gap-1.5 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {formattedDate}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      {days > 0 ? (
                        <>
                          <div
                            className={`font-mono text-xl font-bold tabular-nums leading-none ${
                              days <= 14 ? 'text-red-700' : 'text-blue-700'
                            }`}
                          >
                            {days}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {days === 1 ? 'day left' : 'days left'}
                          </div>
                        </>
                      ) : days === 0 ? (
                        <span className="text-sm font-bold text-red-700">Today</span>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">
                          {Math.abs(days)}d ago
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeExam(exam.id)}
                      aria-label={`Remove ${exam.title}`}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 text-slate-500 hover:text-red-700 hover:border-red-200 hover:bg-red-50 inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
