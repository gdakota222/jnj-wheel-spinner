import { useEffect, useRef, useState } from 'react';

type Props = {
  /** Called once with the first QR code read. */
  onCode: (text: string) => void;
};

/** The browser's own QR reader (Chrome on Android), where there is one. */
type Detector = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type DetectorClass = {
  new (options: { formats: string[] }): Detector;
  getSupportedFormats?: () => Promise<string[]>;
};

/**
 * The camera, reading QR codes, inside the app (D-072, D-078).
 *
 * Chrome on Android reads codes itself; iPhone Safari cannot, so there the
 * bundled decoder is loaded the first time the camera opens, and never on a
 * phone that does not need it. The camera stops the moment this closes.
 * Anything that goes wrong says so in words, and pasting the code always works.
 */
export function QrScanner({ onCode }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: number | undefined;
    let stopped = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setProblem('This browser can’t open the camera here. Paste the code below instead.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch (e) {
        const name = (e as DOMException)?.name;
        setProblem(
          name === 'NotAllowedError'
            ? 'The camera is blocked. Allow it in the browser’s settings, or paste the code below.'
            : 'The camera didn’t start. Paste the code below instead.',
        );
        return;
      }
      if (stopped) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play().catch(() => undefined);
      setReady(true);

      const Native = (window as unknown as { BarcodeDetector?: DetectorClass }).BarcodeDetector;
      let detector: Detector | null = null;
      if (Native) {
        const formats = (await Native.getSupportedFormats?.().catch(() => [])) ?? [];
        if (formats.includes('qr_code')) detector = new Native({ formats: ['qr_code'] });
      }
      const jsQR = detector ? null : (await import('jsqr')).default;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      const tick = async () => {
        if (stopped || done.current || !video.videoWidth) return;
        let text: string | null = null;
        if (detector) {
          const found = await detector.detect(video).catch(() => []);
          text = found[0]?.rawValue ?? null;
        } else if (jsQR && ctx) {
          const scale = Math.min(1, 640 / video.videoWidth);
          canvas.width = Math.round(video.videoWidth * scale);
          canvas.height = Math.round(video.videoHeight * scale);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          text = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })?.data ?? null;
        }
        if (text && !done.current) {
          done.current = true;
          onCode(text);
        }
      };
      timer = window.setInterval(() => void tick(), 250);
    }

    void start();
    return () => {
      stopped = true;
      if (timer) window.clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onCode]);

  return (
    <div className="scanner">
      {problem ? (
        <p className="add__error" role="alert">
          {problem}
        </p>
      ) : (
        <>
          <video ref={videoRef} className="scanner__video" playsInline muted aria-label="Camera view" />
          <p className="list__caption">
            {ready ? 'Point the camera at the roster’s QR code.' : 'Starting the camera…'}
          </p>
        </>
      )}
    </div>
  );
}
