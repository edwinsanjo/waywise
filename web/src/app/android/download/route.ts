import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function resolveApkPath(): string | null {
  const candidates = [
    process.env.ANDROID_APK_PATH,
    '/app/artifacts/saferoute.apk',
    path.resolve(process.cwd(), 'artifacts', 'saferoute.apk'),
    path.resolve(process.cwd(), '..', 'artifacts', 'saferoute.apk'),
  ].filter((p): p is string => Boolean(p));

  for (const candidate of candidates) {
    if (
      fs.existsSync(/*turbopackIgnore: true*/ candidate) &&
      fs.statSync(/*turbopackIgnore: true*/ candidate).isFile()
    ) {
      return candidate;
    }
  }
  return null;
}

export async function GET() {
  const apkPath = resolveApkPath();
  if (!apkPath) {
    return NextResponse.json(
      {
        error:
          'Android APK artifact is not available yet. Run the release build or CI pipeline to publish saferoute.apk.',
      },
      { status: 404 }
    );
  }

  const stat = fs.statSync(/*turbopackIgnore: true*/ apkPath);
  const stream = fs.createReadStream(/*turbopackIgnore: true*/ apkPath);

  const webStream = new ReadableStream({
    start(controller) {
      stream.on('data', (chunk) => controller.enqueue(chunk));
      stream.on('end', () => controller.close());
      stream.on('error', (err) => controller.error(err));
    },
    cancel() {
      stream.destroy();
    },
  });

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Disposition': 'attachment; filename="SafeRoute-v1.0.0.apk"',
      'Content-Length': String(stat.size),
      'Cache-Control': 'no-store',
    },
  });
}
