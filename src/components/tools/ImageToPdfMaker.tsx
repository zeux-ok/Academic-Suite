import { useEffect, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileImage,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';

interface PageItem {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
  width: number;
  height: number;
}

type SizePresetId = '500kb' | '1mb' | '2mb' | '5mb' | 'original';

interface SizePreset {
  id: SizePresetId;
  label: string;
  maxBytes: number | null;
  hint: string;
}

const SIZE_PRESETS: SizePreset[] = [
  { id: '500kb', label: 'Under 500 KB', maxBytes: 500 * 1024, hint: 'Strict ERP / form portals' },
  { id: '1mb', label: 'Under 1 MB', maxBytes: 1024 * 1024, hint: 'Standard college limit' },
  { id: '2mb', label: 'Under 2 MB', maxBytes: 2 * 1024 * 1024, hint: 'Diagrams & 10–20 pages' },
  { id: '5mb', label: 'Under 5 MB', maxBytes: 5 * 1024 * 1024, hint: 'Full lab manuals' },
  { id: 'original', label: 'Original Quality', maxBytes: null, hint: 'Minimal compression' },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image'));
    img.src = url;
  });
}

async function encodePageToJpeg(
  img: HTMLImageElement,
  maxDimension: number,
  quality: number
): Promise<{ dataUrl: string; width: number; height: number }> {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const scale = Math.min(1, maxDimension / Math.max(natW, natH));
  const targetW = Math.max(1, Math.round(natW * scale));
  const targetH = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Paint white backdrop so transparent PNG/WebP pages print cleanly on A4
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  canvas.width = 0;
  canvas.height = 0;
  return { dataUrl, width: targetW, height: targetH };
}

function assembleA4Pdf(
  encodedPages: Array<{ dataUrl: string; width: number; height: number }>
): Blob {
  let doc: jsPDF | null = null;
  const marginMm = 8;

  for (const page of encodedPages) {
    const isLandscape = page.width > page.height;
    const orientation = isLandscape ? 'landscape' : 'portrait';
    if (!doc) {
      doc = new jsPDF({ orientation, unit: 'mm', format: 'a4', compress: true });
    } else {
      doc.addPage('a4', orientation);
    }

    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const maxW = pageW - marginMm * 2;
    const maxH = pageH - marginMm * 2;
    const ratio = Math.min(maxW / page.width, maxH / page.height);
    const drawW = page.width * ratio;
    const drawH = page.height * ratio;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    doc.addImage(page.dataUrl, 'JPEG', x, y, drawW, drawH, undefined, 'FAST');
  }

  if (!doc) {
    throw new Error('No pages to assemble');
  }
  return doc.output('blob');
}

export function ImageToPdfMaker() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [presetId, setPresetId] = useState<SizePresetId>('1mb');
  const [fileName, setFileName] = useState<string>('Assignment_Submission');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progressText, setProgressText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [resultBlobUrl, setResultBlobUrl] = useState<string | null>(null);
  const [resultBytes, setResultBytes] = useState<number | null>(null);
  const [resultMeta, setResultMeta] = useState<{
    hitTarget: boolean;
    maxDim: number;
    quality: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pagesRef = useRef<PageItem[]>([]);
  pagesRef.current = pages;

  useEffect(() => {
    return () => {
      for (const p of pagesRef.current) {
        URL.revokeObjectURL(p.previewUrl);
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (resultBlobUrl) URL.revokeObjectURL(resultBlobUrl);
    };
  }, [resultBlobUrl]);

  const clearGeneratedPdf = () => {
    if (resultBlobUrl) {
      URL.revokeObjectURL(resultBlobUrl);
    }
    setResultBlobUrl(null);
    setResultBytes(null);
    setResultMeta(null);
  };

  const addFiles = async (fileList: FileList | File[]) => {
    setErrorMsg('');
    clearGeneratedPdf();
    const accepted = Array.from(fileList).filter((f) =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(f.type) ||
      /\.(jpe?g|png|webp)$/i.test(f.name)
    );

    if (accepted.length === 0) {
      setErrorMsg('Please select JPG, PNG, or WebP images.');
      return;
    }

    const newItems: PageItem[] = [];
    for (const file of accepted) {
      const previewUrl = URL.createObjectURL(file);
      try {
        const img = await loadImage(previewUrl);
        newItems.push({
          id: `pg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          previewUrl,
          name: file.name,
          size: file.size,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
        });
      } catch {
        URL.revokeObjectURL(previewUrl);
      }
    }

    if (newItems.length === 0) {
      setErrorMsg('Could not read the selected image files.');
      return;
    }
    setPages((prev) => [...prev, ...newItems]);
  };

  const movePage = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= pages.length) return;
    clearGeneratedPdf();
    setPages((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  const removePage = (id: string) => {
    clearGeneratedPdf();
    setPages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const clearAllPages = () => {
    clearGeneratedPdf();
    for (const p of pages) {
      URL.revokeObjectURL(p.previewUrl);
    }
    setPages([]);
    setErrorMsg('');
  };

  const handleBuildPdf = async () => {
    if (pages.length === 0) return;
    setIsProcessing(true);
    setErrorMsg('');
    clearGeneratedPdf();

    const preset = SIZE_PRESETS.find((p) => p.id === presetId) ?? SIZE_PRESETS[1];

    try {
      setProgressText(`Loading ${pages.length} page${pages.length === 1 ? '' : 's'}…`);
      const loadedImages = await Promise.all(pages.map((p) => loadImage(p.previewUrl)));

      const buildAttempt = async (maxDim: number, quality: number) => {
        const encoded = await Promise.all(
          loadedImages.map((img) => encodePageToJpeg(img, maxDim, quality))
        );
        return assembleA4Pdf(encoded);
      };

      if (preset.maxBytes === null) {
        setProgressText('Creating A4 PDF at original quality…');
        const blob = await buildAttempt(2000, 0.9);
        setResultBlobUrl(URL.createObjectURL(blob));
        setResultBytes(blob.size);
        setResultMeta({ hitTarget: true, maxDim: 2000, quality: 0.9 });
        return;
      }

      const ceiling = preset.maxBytes;

      // Dimension ladder keeps handwriting crisp before aggressively shrinking pixels
      const candidateDims = [1650, 1400, 1200, 1000, 820, 680, 560, 440, 340];
      let chosenBlob: Blob | null = null;
      let chosenDim = candidateDims[0];
      let chosenQuality = 0.72;
      let hitTarget = false;

      // First find the largest dimension that can fit at low-safe quality (0.38)
      for (let i = 0; i < candidateDims.length; i++) {
        const dim = candidateDims[i];
        setProgressText(`Optimizing page clarity (${i + 1}/${candidateDims.length})…`);

        // Try comfortable quality first to finish fast
        const highBlob = await buildAttempt(dim, 0.78);
        if (highBlob.size <= ceiling) {
          chosenBlob = highBlob;
          chosenDim = dim;
          chosenQuality = 0.78;
          hitTarget = true;
          break;
        }

        // Check floor quality for this dimension
        const floorQ = dim <= 560 ? 0.22 : 0.34;
        const lowBlob = await buildAttempt(dim, floorQ);
        if (lowBlob.size <= ceiling) {
          // Binary search quality between floorQ and 0.78 for max crispness under ceiling
          let lo = floorQ;
          let hi = 0.78;
          let bestBlob = lowBlob;
          let bestQ = floorQ;
          for (let step = 0; step < 5; step++) {
            const mid = Number(((lo + hi) / 2).toFixed(3));
            const midBlob = await buildAttempt(dim, mid);
            if (midBlob.size <= ceiling) {
              bestBlob = midBlob;
              bestQ = mid;
              lo = mid;
            } else {
              hi = mid;
            }
          }
          chosenBlob = bestBlob;
          chosenDim = dim;
          chosenQuality = bestQ;
          hitTarget = true;
          break;
        }

        chosenBlob = lowBlob;
        chosenDim = dim;
        chosenQuality = floorQ;
      }

      if (!chosenBlob) throw new Error('Unable to generate PDF');

      setResultBlobUrl(URL.createObjectURL(chosenBlob));
      setResultBytes(chosenBlob.size);
      setResultMeta({ hitTarget, maxDim: chosenDim, quality: chosenQuality });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not compile PDF. Try selecting fewer or smaller photos.'
      );
    } finally {
      setIsProcessing(false);
      setProgressText('');
    }
  };

  const totalOriginalBytes = pages.reduce((acc, p) => acc + p.size, 0);
  const selectedPreset = SIZE_PRESETS.find((p) => p.id === presetId) ?? SIZE_PRESETS[1];
  const safeFileName = (fileName.trim().replace(/[^a-zA-Z0-9_-]+/g, '_') || 'Assignment_PDF') + '.pdf';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Upload & Reorder Workspace */}
      <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              addFiles(e.dataTransfer.files);
            }
          }}
          className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
            isDragging
              ? 'border-blue-600 bg-blue-50/60'
              : 'border-slate-300 bg-slate-50/70 hover:border-blue-400'
          }`}
        >
          <Upload className="w-8 h-8 mx-auto text-blue-700" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Select Handwritten Page Photos
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            JPG, PNG, or WebP · Drag and drop here or tap to pick multiple photos from your phone.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length) {
                addFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 min-h-[44px] px-5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <FileImage className="w-4 h-4" />
            Choose Photos
          </button>
          <p className="mt-3 text-[11px] text-slate-500">
            100% local processing · Zero uploads to any server
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        {/* Page List */}
        {pages.length > 0 && (
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="text-sm font-semibold text-slate-900">
                Page Order ({pages.length}) ·{' '}
                <span className="font-mono text-xs font-normal text-slate-500 tabular-nums">
                  {formatBytes(totalOriginalBytes)} total input
                </span>
              </div>
              <button
                type="button"
                onClick={clearAllPages}
                className="text-xs font-semibold text-red-700 hover:text-red-800 min-h-[34px] px-2"
              >
                Clear All
              </button>
            </div>

            <ul className="mt-3 divide-y divide-slate-100">
              {pages.map((page, index) => (
                <li
                  key={page.id}
                  className="py-3 flex items-center gap-3"
                >
                  <span className="font-mono text-xs font-semibold text-slate-500 w-6 text-center shrink-0 tabular-nums">
                    {index + 1}
                  </span>
                  <img
                    src={page.previewUrl}
                    alt={`Assignment page ${index + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-12 h-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {page.name}
                    </p>
                    <p className="text-xs font-mono text-slate-500 tabular-nums">
                      {formatBytes(page.size)} · {page.width}×{page.height}px
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => movePage(index, -1)}
                      disabled={index === 0}
                      title="Move Up"
                      aria-label={`Move page ${index + 1} up`}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35 inline-flex items-center justify-center"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePage(index, 1)}
                      disabled={index === pages.length - 1}
                      title="Move Down"
                      aria-label={`Move page ${index + 1} down`}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35 inline-flex items-center justify-center"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePage(page.id)}
                      title="Remove page"
                      aria-label={`Remove page ${index + 1}`}
                      className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 text-slate-500 hover:text-red-700 hover:border-red-200 hover:bg-red-50 inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Compression Controls & Output */}
      <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            Target Max PDF Size
          </label>
          <div className="space-y-2" role="radiogroup" aria-label="Target PDF file size">
            {SIZE_PRESETS.map((preset) => {
              const active = presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setPresetId(preset.id);
                    clearGeneratedPdf();
                  }}
                  className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 text-blue-950'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {preset.label}
                  </span>
                  <span className="text-xs text-slate-500 text-right truncate">
                    {preset.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="pdf-filename"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Output File Name
          </label>
          <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/20">
            <input
              id="pdf-filename"
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="flex-1 min-h-[42px] px-3 text-sm text-slate-900 focus:outline-none"
              placeholder="Assignment_Submission"
            />
            <span className="px-3 text-xs font-mono text-slate-500 bg-slate-50 border-l border-slate-200 self-stretch flex items-center">
              .pdf
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleBuildPdf}
          disabled={pages.length === 0 || isProcessing}
          className="w-full min-h-[48px] rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-45 transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {progressText || 'Compressing…'}
            </>
          ) : (
            <>Build &amp; Compress A4 PDF</>
          )}
        </button>

        {/* Exact Final File Size Readout in Green */}
        {resultBlobUrl && resultBytes !== null && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-emerald-800">
                  {resultMeta?.hitTarget
                    ? `PDF Ready · Fits ${selectedPreset.label}`
                    : 'PDF Ready (Minimum safe readability reached)'}
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                  {formatBytes(resultBytes)}
                </p>
                <p className="text-xs text-emerald-900/80 font-mono tabular-nums mt-0.5">
                  {pages.length} A4 {pages.length === 1 ? 'page' : 'pages'}
                  {totalOriginalBytes > resultBytes
                    ? ` · Saved ${Math.round(
                        ((totalOriginalBytes - resultBytes) / totalOriginalBytes) * 100
                      )}%`
                    : ''}
                </p>
              </div>
            </div>

            <a
              href={resultBlobUrl}
              download={safeFileName}
              className="w-full min-h-[44px] rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download A4 PDF
            </a>
          </div>
        )}
      </section>
    </div>
  );
}
