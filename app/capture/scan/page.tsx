
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CaptureNav } from "@/components/moneyone/layout/capture-nav";
import { useRouter } from "next/navigation";

export default function ScanReceiptPage() {
  const router = useRouter();

  // Fresh scan session: clear leftover capture data from a previous
  // visit so stale records never resurface.
  useEffect(() => {
    sessionStorage.removeItem("moneyone_bulk_transactions");
    sessionStorage.removeItem("moneyone_bulk_hashes");

    // Fresh session: reset any restored photo state (client router
    // cache can revive component state after Back).
    setCapturedFile(null);
    setIsUnclearImage(false);
    setErrorMessage("");
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setIsCameraReady(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isUnclearImage, setIsUnclearImage] = useState(false);

  // Stop camera and release camera permission resources.
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsCameraReady(false);
  }, []);

  // Release camera when leaving this page.
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Attach camera stream to the video preview.
  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;

    if (!video || !stream) return;

    video.srcObject = stream;

          video.play()
            .then(() => setIsCameraReady(true))
            .catch(() => {
              // Transient race: the video element may not be mounted yet
              // on the first play attempt. Retry once before surfacing
              // an error — a single failure self-heals the next frame.
              setTimeout(() => {
                video.play()
                  .then(() => setIsCameraReady(true))
                  .catch(() => {
                    setErrorMessage(
                      "Unable to display camera preview. Please try again."
                    );
                  });
              }, 300);
            });
  }, [isStartingCamera]);

  // Start rear camera.
  const startCamera = async () => {
    try {
      setErrorMessage("");
      setIsUnclearImage(false);
      setIsStartingCamera(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;

      // Trigger the video attachment effect.
      setIsStartingCamera(false);
      setIsCameraReady(false);

      // Give React time to update the video element.
      requestAnimationFrame(() => {
        const video = videoRef.current;

        if (video) {
          video.srcObject = stream;

          video.play()
            .then(() => setIsCameraReady(true))
            .catch(() => {
              setErrorMessage("Unable to display camera preview.");
            });
        }
      });
    } catch (error) {
      console.error("Camera error:", error);

      if (
        error instanceof DOMException &&
        error.name === "NotAllowedError"
      ) {
        setErrorMessage(
          "Camera permission was denied. Please allow camera access in your browser settings."
        );
      } else if (
        error instanceof DOMException &&
        error.name === "NotFoundError"
      ) {
        setErrorMessage("No camera was found on this device.");
      } else {
        setErrorMessage(
          "Unable to access the camera. Please check your browser and try again."
        );
      }

      setIsStartingCamera(false);
    }
  };

  // Capture a photo from the live camera preview.
  const handleCapture = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) {
      setErrorMessage("Camera is not ready yet. Please try again.");
      return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setErrorMessage("Unable to capture the image.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setErrorMessage("Failed to create the receipt image.");
          return;
        }

        const file = new File(
          [blob],
          `receipt-${Date.now()}.jpg`,
          { type: "image/jpeg" }
        );

        const newPreviewUrl = URL.createObjectURL(blob);

        setCapturedFile(file);
        setPreviewUrl(newPreviewUrl);
        setErrorMessage("");
        setIsUnclearImage(false);

        // Stop camera after taking the photo.
        stopCamera();
      },
      "image/jpeg",
      0.9
    );
  };

  // Retake the receipt photo.
  const handleRetake = async () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setCapturedFile(null);
    setPreviewUrl(null);
    setErrorMessage("");
    setIsUnclearImage(false);

    await startCamera();
  };

  // Send the captured image to the existing AI extraction API.
  const handleConfirm = async () => {
    if (!capturedFile) return;

    try {
      setIsProcessing(true);
      setErrorMessage("");
      setIsUnclearImage(false);

      const formData = new FormData();

      // The existing API expects the FormData key "files".
      formData.append("files", capturedFile);

      const response = await fetch("/api/extract-image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      // Handle an unclear or unrecognisable receipt.
      if (!response.ok) {
        if (response.status === 422) {
          setIsUnclearImage(true);
          setErrorMessage("");
          return;
        }

        throw new Error(
          data.error || "Unable to extract receipt information."
        );
      }

      const newTransactions = Array.isArray(data.transactions)
        ? data.transactions
        : [];

      if (newTransactions.length === 0) {
        setIsUnclearImage(true);
        return;
      }

      // Keep compatibility with the existing Bulk Review page.
      const existingData = sessionStorage.getItem(
        "moneyone_bulk_transactions"
      );

      let existingTransactions = [];

      try {
        const parsedData = existingData
          ? JSON.parse(existingData)
          : [];

        existingTransactions = Array.isArray(parsedData)
          ? parsedData
          : [];
      } catch {
        existingTransactions = [];
      }

      const allTransactions = [
        ...existingTransactions,
        ...newTransactions,
      ];

      sessionStorage.setItem(
        "moneyone_bulk_transactions",
        JSON.stringify(allTransactions)
      );

      // Release preview image memory.
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      sessionStorage.setItem("moneyone_bulk_review_origin", "/capture/scan");
      router.push("/capture/bulk-review");
    } catch (error) {
      console.error("Receipt extraction error:", error);

      setIsUnclearImage(false);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FFF9F5] px-5 pb-10 pt-8 pb-28">
      <div className="mx-auto max-w-lg">

        {/* Header */}
        <div className="mb-7">
          <button
            type="button"
            onClick={() => router.back()}
            className="mb-5 text-sm font-semibold text-[#A49A94] transition hover:text-[#D97857]"
          >
            ← Back
          </button>

          <h1 className="flex items-center gap-3 pl-2 text-3xl font-extrabold text-[#453B35]">
            Scan Receipt
            <img
              src="/images/icons/nav-scan.png"
              alt=""
              className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12"
            />
          </h1>
        </div>

        {/* Camera / Photo Preview */}
        <div className="relative overflow-hidden rounded-[28px] border border-[#F0E5DE] bg-[#292522] shadow-lg">

          <div className="relative aspect-[4/5] w-full">

            {/* Live Camera */}
            {!previewUrl && (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full object-cover ${
                    isCameraReady ? "block" : "hidden"
                  }`}
                />

                {!isCameraReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                    <div className="mb-5">
                      <img
                        src="/images/icons/scan-focus.png"
                        alt=""
                        className="mx-auto h-24 w-24 object-contain"
                      />
                    </div>

                    <h2 className="text-lg font-bold text-white">
                      Ready to scan?
                    </h2>

                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/65">
                      Start your camera and position your receipt
                      inside the camera view.
                    </p>
                  </div>
                )}

                {/* Camera guide */}
                {isCameraReady && (
                  <div className="pointer-events-none absolute inset-5 rounded-2xl border-2 border-dashed border-white/80" />
                )}
              </>
            )}

            {/* Captured Photo Preview */}
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Captured receipt"
                className="h-full w-full object-contain"
              />
            )}

            {/* Camera Status */}
            {isCameraReady && !previewUrl && (
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/45 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-green-400" />
                Camera Ready
              </div>
            )}

            {/* Preview Status */}
            {previewUrl && (
              <div className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md">
                Photo Preview
              </div>
            )}
          </div>
        </div>

        {/* Unclear Receipt Message */}
        {isUnclearImage && (
          <div className="mt-5 rounded-2xl border border-[#F4D8C9] bg-[#FFF1E9] p-5">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-2xl">📷</span>

              <h2 className="text-base font-extrabold text-[#9B624B]">
                We couldn't read your receipt clearly
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#96786A]">
              Some details may be blurry or difficult to recognise.
              Please retake your photo to get a more accurate result.
            </p>

            <div className="mt-4 rounded-xl bg-white/80 p-3">
              <p className="mb-2 text-xs font-bold text-[#80675A]">
                Tips for a clearer scan:
              </p>

              <ul className="space-y-1 text-xs leading-relaxed text-[#968A82]">
                <li>• Place your receipt on a flat surface.</li>
                <li>• Make sure the lighting is bright.</li>
                <li>• Avoid shadows and reflections.</li>
                <li>• Keep the total amount and date visible.</li>
              </ul>
            </div>
          </div>
        )}

        {/* Actual System Error */}
        {errorMessage && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-600">
            {errorMessage}
          </div>
        )}



        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-3">

          {!isCameraReady && !previewUrl && (
            <button
              type="button"
              onClick={startCamera}
              disabled={isStartingCamera}
              className="w-full rounded-2xl bg-gradient-to-r from-[#F8B69C] to-[#ED896C] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#ED896C]/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isStartingCamera
                ? "Starting Camera..."
                : "Start Camera"}
            </button>
          )}

          {isCameraReady && !previewUrl && (
            <button
              type="button"
              onClick={handleCapture}
              className="w-full rounded-2xl bg-gradient-to-r from-[#F8B69C] to-[#ED896C] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#ED896C]/20 transition hover:scale-[1.01] active:scale-[0.98]"
            >
              Capture Receipt
            </button>
          )}

          {/* Normal Preview Actions */}
          {previewUrl && !isUnclearImage && (
            <>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={isProcessing}
                className="w-full rounded-2xl bg-gradient-to-r from-[#F8B69C] to-[#ED896C] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#ED896C]/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isProcessing
                  ? "Extracting Transactions..."
                  : "Confirm & Extract"}
              </button>

              <button
                type="button"
                onClick={handleRetake}
                disabled={isProcessing}
                className="w-full rounded-2xl border border-[#EADBD2] bg-white px-6 py-4 text-sm font-bold text-[#8F8178] transition hover:bg-[#FFF3ED] disabled:opacity-50"
              >
                Retake Photo
              </button>
            </>
          )}

          {/* Retake Action After Unclear Result */}
          {previewUrl && isUnclearImage && (
            <button
              type="button"
              onClick={handleRetake}
              className="w-full rounded-2xl bg-gradient-to-r from-[#F8B69C] to-[#ED896C] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#ED896C]/20 transition hover:scale-[1.01]"
            >
              Retake Photo
            </button>
          )}

        </div>


      </div>
          <CaptureNav />
    </main>
  );
}
