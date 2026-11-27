import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, Info } from 'lucide-react';
import type { CrosshairConfig } from '../types/crosshair';
import { generateAndroidProjectFiles } from '../utils/androidProjectGenerator';
import { buildZipBlob } from '../utils/zipBuilder';

interface AndroidExportViewProps {
  config: CrosshairConfig;
}

export const AndroidExportView: React.FC<AndroidExportViewProps> = ({ config }) => {
  const files = useMemo(() => generateAndroidProjectFiles(config), [config]);
  const [selectedPath, setSelectedPath] = useState<string>(
    'CrosshairX-BGMI/app/src/main/java/com/crosshairx/bgmi/CrosshairConfig.kt'
  );
  const [copied, setCopied] = useState(false);

  const selectedFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleDownloadZip = () => {
    const blob = buildZipBlob(files);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'CrosshairX-BGMI-Android-Project.zip';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Honest APK Compilation Notice & Primary Export CTA */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#151921] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <Info className="h-5 w-5" />
          </div>
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold tracking-tight text-white">
              Android Studio Kotlin Source & GitHub Release APK Workflow
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">
              This web sandbox has no Java, Gradle, or Android SDK installed, so a binary <span className="font-mono-num text-white">.apk</span> cannot be compiled directly here. The ZIP bundle below is pre-configured with <span className="font-mono-num text-white">gradle/libs.versions.toml</span> (<span className="font-mono-num text-amber-300">agp = "9.1.1"</span>), Gradle <span className="font-mono-num text-white">9.3.1</span>, and <span className="font-mono-num text-amber-300">.github/workflows/build-apk.yml</span>—push it to a GitHub repo's <span className="font-mono-num text-white">main</span> branch to automatically compile and publish the <span className="font-mono-num text-white">.apk</span> directly under GitHub Releases for phone download.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          className="flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
        >
          <Download className="h-4 w-4" />
          <span>Download Android ZIP</span>
        </button>
      </div>

      {/* Live Synced File Explorer + Code Preview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-1.5 rounded-2xl border border-white/10 bg-[#151921] p-3 lg:col-span-4">
          <div className="px-2 py-1 text-xs font-semibold text-slate-300">
            Project Files ({files.length})
          </div>
          {files.map((file) => {
            const shortName = file.path.replace('CrosshairX-BGMI/', '');
            const active = file.path === selectedFile.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedPath(file.path)}
                className={`flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-left text-xs transition-colors ${
                  active
                    ? 'bg-amber-500/15 text-amber-300 font-semibold'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <FileCode2 className="h-4 w-4 shrink-0 opacity-75" />
                <span className="truncate font-mono-num">{shortName}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D0F12] lg:col-span-8">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#151921] px-4 py-2.5">
            <span className="truncate font-mono-num text-xs text-slate-300">
              {selectedFile.path}
            </span>
            <button
              type="button"
              onClick={handleCopyFile}
              className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-[#1B202B] px-3 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="max-h-[520px] overflow-auto p-4 font-mono-num text-xs leading-relaxed text-slate-200">
            <code>{selectedFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
