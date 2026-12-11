import fs from 'node:fs';
import path from 'node:path';
import { AndroidDownloadView, type ApkMetadata } from '@/components/AndroidDownloadView';

export const dynamic = 'force-dynamic';

function readApkMetadata(): ApkMetadata {
  const metaCandidates = [
    '/app/artifacts/apk-meta.json',
    path.resolve(process.cwd(), 'artifacts', 'apk-meta.json'),
    path.resolve(process.cwd(), '..', 'artifacts', 'apk-meta.json'),
  ];
  const apkCandidates = [
    process.env.ANDROID_APK_PATH,
    '/app/artifacts/saferoute.apk',
    path.resolve(process.cwd(), 'artifacts', 'saferoute.apk'),
    path.resolve(process.cwd(), '..', 'artifacts', 'saferoute.apk'),
  ].filter((p): p is string => Boolean(p));

  const apkPath = apkCandidates.find(
    (p) =>
      fs.existsSync(/*turbopackIgnore: true*/ p) &&
      fs.statSync(/*turbopackIgnore: true*/ p).isFile()
  );

  let parsedMeta: Partial<ApkMetadata> = {};
  for (const mPath of metaCandidates) {
    if (fs.existsSync(/*turbopackIgnore: true*/ mPath)) {
      try {
        parsedMeta = JSON.parse(
          fs.readFileSync(/*turbopackIgnore: true*/ mPath, 'utf8')
        ) as Partial<ApkMetadata>;
        break;
      } catch {
        // Ignore malformed metadata file
      }
    }
  }

  const stat = apkPath ? fs.statSync(/*turbopackIgnore: true*/ apkPath) : null;

  return {
    available: Boolean(stat),
    version: parsedMeta.version || '1.0.0',
    packageName: parsedMeta.packageName || 'com.saferoute.app',
    apiUrl: parsedMeta.apiUrl || 'https://waywise.crucibles.studio',
    sizeBytes: stat ? stat.size : parsedMeta.sizeBytes ?? 0,
    sha256: parsedMeta.sha256 || null,
    builtAt: parsedMeta.builtAt || (stat ? stat.mtime.toISOString() : null),
  };
}

export default function AndroidPage() {
  const metadata = readApkMetadata();
  return <AndroidDownloadView metadata={metadata} />;
}
