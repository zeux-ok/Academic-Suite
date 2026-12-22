import type { ToolNavItem, ToolSeoContent, ToolSlug } from '../types/tools';

export const BASE_SITE_URL = 'https://campustoolkit.examphotokit.workers.dev/';

export const TOOL_ITEMS: ToolNavItem[] = [
  {
    slug: 'attendance',
    shortLabel: 'Attendance',
    title: '75% Attendance & Bunk Calculator',
    headline: '75% Attendance & Bunk Calculator',
    subheading:
      'Check how many lectures you can safely skip or need to attend continuously to meet your college minimum attendance requirement.',
    metaTitle: '75% Attendance & Bunk Calculator 2027 — CampusToolKit',
    metaDescription:
      'Calculate safe bunks or required classes to hit 75% attendance across Indian colleges. Track subject-wise classes privately in your browser for 2027 semesters.',
  },
  {
    slug: 'cgpa',
    shortLabel: 'SGPA / CGPA',
    title: 'SGPA / CGPA to Percentage Calculator',
    headline: 'Indian University SGPA / CGPA Converter',
    subheading:
      'Convert CGPA or multi-semester SGPA into official percentage using MAKAUT, Calcutta University, WBSU, Burdwan, CBSE, ICSE, VTU, and Mumbai University formulas.',
    metaTitle: 'SGPA & CGPA to Percentage Calculator 2027 — CampusToolKit',
    metaDescription:
      'Convert MAKAUT, CU, WBSU, Burdwan, CBSE, VTU, and Mumbai University CGPA to percentage instantly. Generate printable reports for SVMCM and NSP scholarships.',
  },
  {
    slug: 'image-to-pdf',
    shortLabel: 'Image to PDF',
    title: 'Assignment Image-to-PDF Maker & Compressor',
    headline: 'Handwritten Assignment Image-to-PDF Compressor',
    subheading:
      'Combine phone photos of handwritten pages into a crisp A4 PDF compressed strictly under 500 KB, 1 MB, 2 MB, or 5 MB—processed 100% locally in your browser.',
    metaTitle: 'Assignment Image to PDF Compressor (Under 1 MB) 2027 — CampusToolKit',
    metaDescription:
      'Turn handwritten assignment photos into one A4 PDF strictly under 500 KB, 1 MB, or 2 MB for Google Classroom and university portals with zero server uploads.',
  },
  {
    slug: 'target-cgpa',
    shortLabel: 'Target CGPA',
    title: 'Target CGPA & Semester Marks Predictor',
    headline: 'Target CGPA & Semester Marks Predictor',
    subheading:
      'Find the exact average SGPA needed across your remaining semesters or credits to hit placement cutoffs, distinction, or scholarship targets.',
    metaTitle: 'Target CGPA & Semester SGPA Predictor 2027 — CampusToolKit',
    metaDescription:
      'Enter current CGPA, completed semesters, and goal CGPA to calculate the exact SGPA required in upcoming semesters for 2027 placements and scholarships.',
  },
  {
    slug: 'study-timer',
    shortLabel: 'Exam Timer',
    title: '2027 Exam Countdown & Pomodoro Study Timer',
    headline: '2027 Exam Countdown & Focus Timer',
    subheading:
      'Stay disciplined during semester prep with a distraction-free Pomodoro study timer, gentle audio chime, and saved countdown tracker for 2027 exams.',
    metaTitle: '2027 Exam Countdown & Pomodoro Study Timer — CampusToolKit',
    metaDescription:
      'Free 25/5 Pomodoro focus timer with audio chime and custom 2027 exam countdown tracker saved locally in your browser for university exam preparation.',
  },
];

export const TOOL_SEO_CONTENT: Record<ToolSlug, ToolSeoContent> = {
  attendance: {
    guideTitle: 'Complete Guide to the 75% College Attendance Rule in India (2027)',
    introParagraphs: [
      'Most Indian universities and affiliated engineering, science, and commerce colleges—including MAKAUT, Calcutta University, VTU, AKTU, Anna University, Mumbai University, and autonomous institutes—enforce a mandatory minimum attendance criterion of 75% to sit for end-semester examinations. Some postgraduate programs and lab-intensive courses raise this bar to 80% or 85%, while medical condonation may occasionally permit 65% to 74% with valid documentation.',
      'Tracking your exact attendance percentage before every weekend or college fest prevents last-minute detention anxiety. CampusToolKit calculates both directions instantaneously: when you are comfortably above your target, it tells you the maximum number of consecutive lectures you can miss without slipping below the threshold; when you fall short, it computes the exact streak of classes required to recover back above 75%.',
      'With the built-in Subject-Wise Tracker saved privately in your browser storage, you can log daily lectures and practical labs in one tap without creating an account or uploading your timetable to any external server. Convert raw class counts into estimated days based on your typical daily schedule so you can plan travel, hackathons, and exam revision realistically.',
    ],
    formulaTitle: 'Attendance & Bunk Formula Reference',
    formulas: [
      {
        label: 'Current Attendance %',
        formula: '(Present / Total) × 100',
        note: 'Rounded to 2 decimals; never round up silently when near 75%.',
      },
      {
        label: 'Safe Bunks Available',
        formula: 'floor((Present × 100 − Target × Total) / Target)',
        note: 'Valid when current attendance is greater than or equal to Target %.',
      },
      {
        label: 'Classes Needed to Recover',
        formula: 'ceil((Target × Total − Present × 100) / (100 − Target))',
        note: 'Assumes you attend every upcoming held class continuously.',
      },
      {
        label: 'Estimated Days',
        formula: 'Classes / Classes per Day',
        note: 'Defaults to 5 classes/day; adjust to match your weekly timetable.',
      },
    ],
    stepsTitle: 'How to Use the Attendance & Bunk Calculator',
    steps: [
      'Select your institution’s required minimum percentage (65%, 70%, 75%, 80%, or 85%).',
      'Enter the total classes you have attended (Present) and total classes held so far (Total).',
      'Adjust Classes per Day (default 5) to view safe bunks or recovery streaks in approximate college days.',
      'Toggle "What if I bunk tomorrow?" to preview the exact drop if you skip one full day of lectures.',
      'Add individual theory and lab subjects below to track attendance per subject in localStorage all semester.',
    ],
    faqs: [
      {
        question: 'How is 75% attendance calculated if I have 30 present out of 40 classes?',
        answer:
          'Divide 30 by 40 and multiply by 100, which equals exactly 75.00%. You cannot safely bunk even 1 more class right now because missing 1 class drops you to 30/41 (73.17%).',
      },
      {
        question: 'Does this calculator save my college subjects privately?',
        answer:
          'Yes. All subject names, present counts, and bunk counts are stored solely in your device’s browser localStorage. Zero data is transmitted to any backend server.',
      },
      {
        question: 'If my attendance is 74.6%, do Indian universities round it up to 75%?',
        answer:
          'Do not rely on rounding. Most university exam portals enforce a strict ≥ 75.00% cutoff. Attend at least 1 additional lecture (or check your faculty’s official attendance sheet) to stay safely above 75%.',
      },
      {
        question: 'Should I track labs and theory lectures separately?',
        answer:
          'Yes. Many colleges mandate 75% separately in theory papers and practical laboratories. Use the Subject-Wise Tracker to monitor each theory course and lab independently.',
      },
    ],
  },
  cgpa: {
    guideTitle: 'Official Indian University CGPA & SGPA to Percentage Conversion Guide (2027)',
    introParagraphs: [
      'When filling out scholarship forms such as Swami Vivekananda Merit-cum-Means (SVMCM), National Scholarship Portal (NSP), GATE registrations, government job applications, or campus placement portals, students are frequently asked to enter an equivalent percentage instead of a 10-point CGPA or DGPA.',
      'Because India does not enforce a single uniform conversion multiplier, using the wrong formula can cause discrepancies during document verification. For instance, MAKAUT (formerly WBUT) mandates subtracting 0.75 before multiplying by 10, while Calcutta University under CBCS uses a direct CGPA × 10 rule, and CBSE/ICSE boards apply CGPA × 9.5.',
      'CampusToolKit pairs official university presets with a Multi-Semester SGPA Average Calculator supporting Semesters 1 through 8 with optional credit weights. When you need proof for a scholarship officer or HR team, click Copy Summary for instant paste-ready text or Print Conversion Report to save a clean, watermark-free PDF directly from your browser.',
    ],
    formulaTitle: 'University-Specific Conversion Formulas',
    formulas: [
      {
        label: 'MAKAUT (WBUT)',
        formula: '(DGPA or SGPA − 0.75) × 10',
        note: 'Applicable to MAKAUT B.Tech, BCA, BBA, and PG semester mark sheets.',
      },
      {
        label: 'Calcutta University (CU)',
        formula: 'CGPA × 10',
        note: 'Standard 20-point CBCS grading scale reference included below.',
      },
      {
        label: 'WBSU & Burdwan University',
        formula: '(CGPA − 0.5) × 10',
        note: 'Common conversion rule across WB State & Burdwan affiliated colleges.',
      },
      {
        label: 'CBSE / ICSE Boards',
        formula: 'CGPA × 9.5',
        note: 'Indicative percentage multiplier published on official board mark sheets.',
      },
      {
        label: 'VTU / Mumbai University',
        formula: '(CGPA − 0.75) × 10  or  (7.1 × CGPA) + 11',
        note: 'Switch between VTU CBCS formula and Mumbai University revised scale.',
      },
      {
        label: 'Standard 10-Point Scale',
        formula: 'CGPA × 10',
        note: 'Default multiplier when a university prescribes a 1:10 linear scale.',
      },
    ],
    stepsTitle: 'How to Convert CGPA or Compute Multi-Semester Average',
    steps: [
      'Choose your university preset (MAKAUT, Calcutta University, WBSU/Burdwan, CBSE/ICSE, VTU/MU, or Standard).',
      'Use Single CGPA Mode if you already have a final DGPA/CGPA, or switch to Multi-Semester SGPA Mode.',
      'In Multi-Semester Mode, enter each semester’s SGPA (1–8) and optionally toggle credit weights for exact weighting.',
      'Review the calculated CGPA, equivalent percentage, and First Class / Distinction division.',
      'Copy the clean text summary or click Print / Save Report for SVMCM, NSP, or internship applications.',
    ],
    faqs: [
      {
        question: 'What is the official MAKAUT DGPA to percentage formula for 2027?',
        answer:
          'MAKAUT (WBUT) uses (DGPA − 0.75) × 10. For example, a DGPA of 8.25 converts to (8.25 − 0.75) × 10 = 75.00%.',
      },
      {
        question: 'How does Calcutta University CBCS convert CGPA to percentage?',
        answer:
          'Under the Calcutta University CBCS system, the percentage is generally calculated by multiplying the CGPA by 10 (e.g., 7.80 CGPA equals 78.00%). Always verify with the reverse side of your official grade sheet.',
      },
      {
        question: 'What is the difference between simple SGPA average and credit-weighted CGPA?',
        answer:
          'A simple average treats every semester equally, whereas a credit-weighted CGPA multiplies each semester’s SGPA by its total credits before dividing by total credits earned. Enable credit weights whenever semesters carry different credit loads.',
      },
      {
        question: 'Can I use the printed report for SVMCM or NSP scholarship drafts?',
        answer:
          'The printable summary gives you a clean reference sheet for filling online forms accurately. When uploading official proof, always attach your university-issued mark sheet or conversion certificate.',
      },
    ],
  },
  'image-to-pdf': {
    guideTitle: 'How to Compress Handwritten Assignment Photos Under 1 MB Without Losing Clarity',
    introParagraphs: [
      'University submission portals, Google Classroom uploads, NPTEL assignments, and exam answer-script portals frequently enforce strict file size limits such as 500 KB, 1 MB, or 2 MB per PDF. Modern smartphone cameras save each handwritten page at 3 MB to 7 MB, making a simple 10-page assignment exceed upload limits by more than 40 MB.',
      'Uploading private handwritten notes, ID proofs, or signed college documents to unknown online PDF websites introduces privacy risks and slow mobile queues. CampusToolKit runs the entire image resizing, white-balance friendly JPEG encoding, and A4 PDF assembly right inside your browser using HTML5 Canvas and jsPDF—zero bytes ever leave your device.',
      'When you pick a strict target size (Under 500 KB, Under 1 MB, Under 2 MB, or Under 5 MB), our adaptive client-side engine dynamically searches optimal resolution and JPEG quality across all selected pages so your merged A4 PDF finishes strictly under the target limit while keeping blue and black ink sharp and legible for faculty grading.',
    ],
    formulaTitle: 'Recommended PDF Size Presets for Indian Portals',
    formulas: [
      {
        label: 'Under 500 KB',
        formula: 'Best for 1–5 page forms or lab notices',
        note: 'Ideal for strict university ERP, scholarship, and exam form uploads.',
      },
      {
        label: 'Under 1 MB',
        formula: 'Best for 4–12 handwritten pages',
        note: 'Matches standard college portal limits and fast mobile data uploads.',
      },
      {
        label: 'Under 2 MB',
        formula: 'Best for 10–25 handwritten pages',
        note: 'Maintains high ink crispness for diagrams, graphs, and derivations.',
      },
      {
        label: 'Under 5 MB',
        formula: 'Best for full lab manuals or records',
        note: 'Balances sharp visual fidelity for long assignments on Classroom.',
      },
      {
        label: 'Original Quality',
        formula: 'Minimal compression (A4 fitted)',
        note: 'Preserves full page resolution when no upload cap applies.',
      },
    ],
    stepsTitle: 'Steps to Create a Portal-Ready Assignment PDF',
    steps: [
      'Tap or drag multiple JPG, PNG, or WebP photos of your handwritten assignment pages into the upload box.',
      'Reorder pages using Move Up and Move Down until Page 1 through Page N follow your exact notebook sequence.',
      'Select your required max PDF size preset (Under 500 KB, 1 MB, 2 MB, 5 MB, or Original Quality).',
      'Click "Build & Compress PDF" to process every image strictly inside your browser memory.',
      'Verify the green final file size indicator and download your single clean A4 PDF ready for submission.',
    ],
    faqs: [
      {
        question: 'Are my assignment photos or documents uploaded to any server?',
        answer:
          'Never. Compression and PDF creation execute 100% locally in your browser using HTML5 Canvas and jsPDF. Your files stay completely private even if you disconnect from Wi-Fi after loading the page.',
      },
      {
        question: 'How does it guarantee my PDF stays strictly under 1 MB or 500 KB?',
        answer:
          'The engine runs an iterative binary-search pass adjusting image scale and JPEG quality, measuring the actual compiled PDF byte length until the final output fits comfortably below your selected ceiling.',
      },
      {
        question: 'Will handwritten ink still be readable after compression?',
        answer:
          'Yes. For typical 5–12 page assignments targeting 1 MB, adaptive dimension scaling retains legible text and clear diagrams. For very dense pencil notes or 20+ pages, select Under 2 MB for maximum sharpness.',
      },
      {
        question: 'What page size and orientation are generated?',
        answer:
          'Every image is centered and scaled proportionally onto clean A4 pages (210 × 297 mm), automatically matching portrait or landscape orientation so nothing is stretched or cropped.',
      },
    ],
  },
  'target-cgpa': {
    guideTitle: 'Plan Your Placement & Scholarship Target CGPA Before 2027 Finals',
    introParagraphs: [
      'Campus placement drives across TCS Digital, Infosys, Wipro, Cognizant, Capgemini, and product-based recruiters commonly screen candidates at 6.0, 7.0, 7.5, or 8.0 CGPA, while competitive scholarships and higher-study fellowships demand sustained First Class with Distinction standing. Guessing how hard you need to push in upcoming semesters often leads to underestimating late-degree inertia.',
      'Because each completed semester locks in a larger share of your cumulative average, raising your CGPA from 7.2 to 8.0 after Semester 6 requires a dramatically higher SGPA than making the same jump after Semester 2. CampusToolKit calculates the exact mathematical SGPA required across your remaining semesters—and immediately alerts you when a goal exceeds the 10.0 maximum.',
      'You can plan using equal-weight semesters or switch to exact credit totals when your final-year project semester carries fewer or more credits than core theory semesters. Use the instant Max Possible CGPA readout to benchmark realistic targets for your 2027 academic roadmap.',
    ],
    formulaTitle: 'Target CGPA & Maximum Achievable Formulas',
    formulas: [
      {
        label: 'Required Average SGPA',
        formula: '(Target × (Done + Remaining) − Current × Done) / Remaining',
        note: 'Works identically for either semester count or exact credit totals.',
      },
      {
        label: 'Maximum Possible CGPA',
        formula: '(Current × Done + 10.0 × Remaining) / (Done + Remaining)',
        note: 'Assumes a perfect 10.00 SGPA in every remaining semester.',
      },
      {
        label: 'Feasibility Thresholds',
        formula: '≤ 9.0 Achievable · 9.01–10.0 Tough · > 10.0 Impossible',
        note: 'Alerts clearly distinguish realistic goals from unreachable targets.',
      },
    ],
    stepsTitle: 'How to Predict Your Required Semester SGPA',
    steps: [
      'Choose whether to calculate by Semesters (quick mode) or exact Credits (for CBCS accuracy).',
      'Enter your current cumulative CGPA from your latest published mark sheet.',
      'Fill in your completed semesters/credits and how many remain before graduation.',
      'Type your desired Target CGPA (or tap quick presets like 7.5, 8.0, 8.5, or 9.0).',
      'Review the exact required SGPA per remaining semester and check the feasibility guidance.',
    ],
    faqs: [
      {
        question: 'Can I jump from 7.0 CGPA after 4 semesters to 8.0 CGPA by Semester 8?',
        answer:
          'With 4 completed and 4 remaining semesters, you must average (8.0 × 8 − 7.0 × 4) / 4 = 9.00 SGPA across every single remaining semester to graduate with exactly 8.00 CGPA.',
      },
      {
        question: 'What if the calculator says my target is not achievable?',
        answer:
          'If your required average SGPA exceeds 10.00, no combination of perfect grades can hit that target mathematically. Check the Max Possible CGPA readout to set the highest realistic goal instead.',
      },
      {
        question: 'Why should final-year students use Credit mode?',
        answer:
          'In many B.Tech and B.Sc CBCS programs, Semesters 7 and 8 carry fewer credits (for example 14–16 credits) than Semesters 3–6 (22–24 credits). Using exact credit counts prevents overestimating how much a final semester can shift your CGPA.',
      },
    ],
  },
  'study-timer': {
    guideTitle: 'Master 2027 Semester Exams with Pomodoro Focus & Countdown Tracking',
    introParagraphs: [
      'Balancing theory subjects, practical records, coding practice, and internal assessments becomes far less stressful when time is broken into calm, focused blocks. The classic Pomodoro method—25 minutes of uninterrupted study followed by a 5-minute break—keeps mental fatigue low and prevents phone-scrolling drift during long revision nights.',
      'CampusToolKit pairs a clean, zero-distraction study timer with a synthesized Web Audio API bell chime so you never need to keep an eye on the clock or download external audio files. Choose between classic 25/5 Pomodoro sessions, 50/10 deep-work blocks for solving past university papers, or 15/3 quick recall sprints before viva exams.',
      'Below the timer, maintain your personal 2027 Exam Countdown list saved securely in browser localStorage. Seeing exact days remaining for mid-semesters, MAKAUT/CU finals, GATE 2027, or competitive tests helps prioritize high-weightage chapters week by week.',
    ],
    formulaTitle: 'Recommended Study Session Cadences',
    formulas: [
      {
        label: 'Classic Pomodoro',
        formula: '25 min Focus · 5 min Break',
        note: 'Best for daily lecture revision, notes, and MCQ practice.',
      },
      {
        label: 'Deep Work Block',
        formula: '50 min Focus · 10 min Break',
        note: 'Ideal for full past-year question papers, coding, and derivations.',
      },
      {
        label: 'Quick Sprint',
        formula: '15 min Focus · 3 min Break',
        note: 'Helpful for formula flashcards and overcoming study inertia.',
      },
    ],
    stepsTitle: 'How to Build a Consistent Exam Study Routine',
    steps: [
      'Select your preferred cadence: 25/5 Pomodoro, 50/10 Deep Work, or 15/3 Sprint.',
      'Press Start and keep the browser tab open; a gentle synthesized chime plays when the session ends.',
      'Use the 5-minute break to stand up, drink water, and rest your eyes away from screens.',
      'Add upcoming 2027 semester exams or entrance tests in the countdown tracker to monitor days left.',
    ],
    faqs: [
      {
        question: 'Does the study timer audio chime work without internet after loading?',
        answer:
          'Yes. The completion chime is generated locally using your browser’s built-in Web Audio API—zero MP3 downloads or streaming links are required.',
      },
      {
        question: 'Are my 2027 exam countdown dates saved if I close the tab?',
        answer:
          'Yes. Every exam title, date, and your completed focus session count are saved automatically inside localStorage on your device.',
      },
      {
        question: 'Will the timer stay accurate if I switch tabs briefly?',
        answer:
          'Yes. Instead of blindly subtracting 1 second per tick, the timer compares against real elapsed clock time (Date.now()) so tab throttling never causes drift.',
      },
    ],
  },
};

export function getToolBySlug(slug: string | null): ToolNavItem {
  const match = TOOL_ITEMS.find((item) => item.slug === slug);
  return match ?? TOOL_ITEMS[0];
}
