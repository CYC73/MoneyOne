
"use client";

import { useState } from "react";
import type { Transaction } from "@/components/moneyone/types/transaction";
import { useRouter } from "next/navigation";

type UploadedFile = {
  id: string;
  file: File;
  preview: string;
  isPdf: boolean;
};

// Compress image before sending it to Groq
const compressImage = async (file: File): Promise<File> => {
  try {
    const bitmap = await createImageBitmap(file);

    const MAX_DIMENSION = 1800;

    let width = bitmap.width;
    let height = bitmap.height;

    // Resize while keeping the original aspect ratio
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const ratio = Math.min(
        MAX_DIMENSION / width,
        MAX_DIMENSION / height
      );

      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      bitmap.close();
      return file;
    }

    // Use a white background in case the original image is transparent
    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, width, height);

    context.drawImage(bitmap, 0, 0, width, height);

    bitmap.close();

    // Convert the resized image into JPEG
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.9);
    });

    if (!blob) {
      return file;
    }

    const newFileName =
      file.name.replace(/\.[^/.]+$/, "") + ".jpg";

    return new File([blob], newFileName, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch (error) {
    console.error("Image compression error:", error);

    // Use original image if compression fails
    return file;
  }
};

// Convert each PDF page into a JPEG image
const convertPdfToImages = async (file: File): Promise<File[]> => {
  const pdfjs = await import("pdfjs-dist");

  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

  const pdfData = new Uint8Array(await file.arrayBuffer());

  const pdf = await pdfjs.getDocument({
    data: pdfData,
  }).promise;

  try {
    const MAX_PAGES = 3;

    if (pdf.numPages > MAX_PAGES) {
      throw new Error(
        `${file.name} has ${pdf.numPages} pages. For now, each PDF can contain up to ${MAX_PAGES} pages.`
      );
    }

    const imageFiles: File[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);

      const originalViewport = page.getViewport({ scale: 1 });

      const scale = Math.min(
        1.5,
        1800 / Math.max(
          originalViewport.width,
          originalViewport.height
        )
      );

      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error(`Unable to process page ${pageNumber} of ${file.name}.`);
      }

      context.fillStyle = "#FFFFFF";
      context.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas,
        viewport,
      }).promise;

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.9);
      });

      if (!blob) {
        throw new Error(`Unable to convert page ${pageNumber} of ${file.name}.`);
      }

      const imageFile = new File(
        [blob],
        `${file.name.replace(/\.pdf$/i, "")}-page-${pageNumber}.jpg`,
        {
          type: "image/jpeg",
          lastModified: Date.now(),
        }
      );

      imageFiles.push(imageFile);

      page.cleanup();
    }

    return imageFiles;
  } finally {
     // Release PDF resources after processing
    pdf.cleanup();
  }
};

// Wait before sending the next image
const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export default function UploadPage() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState("");
  // Store filenames of images that have already been processed
  const [duplicateFiles, setDuplicateFiles] = useState<string[]>([]);

  // Track whether the current extraction attempt has finished
  const [extractionCompleted, setExtractionCompleted] = useState(false);

  const [extractedTransactions, setExtractedTransactions] =
    useState<Transaction[]>([]);

  const router = useRouter();

  // 1. Handle selected files
  const handleFiles = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    const selectedArray = Array.from(selectedFiles);

    const supportedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    const validFiles = selectedArray.filter((file) =>
      supportedTypes.includes(file.type)
    );

    if (validFiles.length !== selectedArray.length) {
      setExtractionError(
        "Some files were skipped. Only JPG, PNG, WEBP and PDF files are supported."
      );
    } else {
      setExtractionError("");
    }

    const newFiles = validFiles.map((file) => {
      const isPdf = file.type === "application/pdf";

      return {
        id: crypto.randomUUID(),
        file,
        preview: isPdf ? "" : URL.createObjectURL(file),
        isPdf,
      };
    });

    setFiles((current) => [...current, ...newFiles]);
  };
  // 2. Remove uploaded file
  const removeFile = (id: string) => {
    setFiles((current) => {
      const target = current.find((item) => item.id === id);

      if (target?.preview) {
        URL.revokeObjectURL(target.preview);
      }

      return current.filter((item) => item.id !== id);
    });
  };

  
  // 3. Extract transactions
  const handleExtract = async () => {
    if (files.length === 0) return;

    setExtractionError("");
    setExtractedTransactions([]);
    setDuplicateFiles([]);
    setExtractionCompleted(false);
    setIsExtracting(true);

    try {
      const allTransactions: Transaction[] = [];

      // Step 1: Prepare all files for AI extraction
      const filesToExtract: {
        file: File;
        originalName: string;
      }[] = [];

      for (const uploadedFile of files) {
        if (uploadedFile.isPdf) {
          // Convert PDF pages into JPEG images
          const pdfImages = await convertPdfToImages(
            uploadedFile.file
          );

          for (const imageFile of pdfImages) {
            filesToExtract.push({
              file: imageFile,
              originalName: uploadedFile.file.name,
            });
          }
        } else {
          // Compress normal images before uploading
          const compressedFile = await compressImage(
            uploadedFile.file
          );

          filesToExtract.push({
            file: compressedFile,
            originalName: uploadedFile.file.name,
          });
        }
      }

      // Step 2: Send each image to the existing AI API
      for (let i = 0; i < filesToExtract.length; i++) {
        const currentFile = filesToExtract[i];

        const formData = new FormData();
        formData.append("files", currentFile.file);

        const response = await fetch("/api/extract-image", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        // Collect duplicate image information
        if (Array.isArray(data.duplicateFiles)) {
          setDuplicateFiles((current) => [
            ...new Set([
              ...current,
              ...data.duplicateFiles.filter(
                (name: unknown): name is string =>
                  typeof name === "string"
              ),
            ]),
          ]);
        }

        // Check API response
        if (!response.ok) {
          throw new Error(
            `${currentFile.originalName} (page/image ${i + 1}): ${
              data.error || "Failed to extract transactions."
            }`
          );
        }

        if (!Array.isArray(data.transactions)) {
          throw new Error(
            "Invalid transaction data returned by AI."
          );
        }

        // Combine extracted transactions
        allTransactions.push(
          ...(data.transactions as Transaction[])
        );

        setExtractedTransactions([...allTransactions]);

        // Save progress after each successful extraction
        sessionStorage.setItem(
          "moneyone_bulk_transactions",
          JSON.stringify(allTransactions)
        );

        // Wait before sending the next image
        if (i < filesToExtract.length - 1) {
          await wait(5000);
        }
      }

      // If every uploaded image was a duplicate, clear the file list so
      // the user can immediately upload different records and retry.
      if (allTransactions.length === 0 && duplicateFiles.length > 0) {
        setFiles((current) => {
          for (const item of current) {
            if (item.preview) {
              URL.revokeObjectURL(item.preview);
            }
          }
          return [];
        });
      }

      setExtractionCompleted(true);

    } catch (error) {
      console.error("File extraction error:", error);

      setExtractionError(
        error instanceof Error
          ? error.message
          : "Something went wrong while extracting transactions."
      );

    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--mo-cream)] px-5 py-8">
      <div className="mx-auto max-w-[760px]">

        {/* Header */}
        <button
          type="button"
          onClick={() => window.history.back()}
          className="mb-6 text-sm font-bold text-[#938983]"
        >
          ← Back
        </button>

        <div className="mb-8">
          <p className="text-xs font-extrabold tracking-[0.2em] text-[#F29979]">
            SMART CAPTURE
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-[#34302E]">
            Upload Your Records 📁
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#938983]">
            Drop receipts, payment screenshots, or bank / TNG statement PDFs.
            MoneyOne will help turn them into organised financial records.
          </p>
        </div>

        {/* Upload Area */}
        <label
          onDragOver={(event) => {
            event.preventDefault();
            if (!isExtracting) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);

            if (!isExtracting) {
              handleFiles(event.dataTransfer.files);
            }
          }}
          className={`flex min-h-[260px] flex-col items-center justify-center rounded-[28px] border-2 border-dashed p-8 text-center transition-all ${
            isDragging
              ? "border-[#F29979] bg-[#FDF0EA] scale-[1.01]"
              : "border-[#E8DCD3] bg-white/70 hover:border-[#F29979] hover:bg-[#FDF0EA]/50"
          } ${
            isExtracting
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer"
          }`}
        >
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            disabled={isExtracting}
            className="hidden"
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />

          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#FDF0EA] text-4xl shadow-sm">
            📂
          </div>

          <h2 className="text-lg font-extrabold text-[#34302E]">
            Drop your files here
          </h2>

          <p className="mt-2 text-sm text-[#938983]">
            or click to browse your device
          </p>

          <span className="mt-5 rounded-full bg-[#FDF0EA] px-4 py-2 text-xs font-bold text-[#D78365]">
            JPG · JPEG · PNG · WEBP · PDF
          </span>
        </label>

        {/* Uploaded Files */}
        {files.length > 0 && (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#34302E]">
                Uploaded Files
              </h2>

              <span className="text-xs font-bold text-[#938983]">
                {files.length} files
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {files.map((item) => (
                <div
                  key={item.id}
                  className="relative overflow-hidden rounded-2xl border border-[#F1EAE5] bg-white p-3 shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => removeFile(item.id)}
                    disabled={isExtracting}
                    aria-label={`Remove ${item.file.name}`}
                    className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm text-[#938983] shadow disabled:opacity-40"
                  >
                    ✕
                  </button>

                  {item.isPdf ? (
                  <div className="mb-3 flex h-28 w-full flex-col items-center justify-center rounded-xl bg-[#FDF0EA]">
                    <span className="text-4xl">📄</span>
                    <span className="mt-2 text-xs font-extrabold text-[#D78365]">
                      PDF DOCUMENT
                    </span>
                  </div>
                ) : (
                  <img
                    src={item.preview}
                    alt={item.file.name}
                    className="mb-3 h-28 w-full rounded-xl object-cover"
                  />
                )}

                <p className="truncate text-xs font-bold text-[#62574F]">
                  {item.file.name}
                </p>

                <p className="mt-1 text-[10px] text-[#938983]">
                  {item.isPdf ? "PDF Document" : "Image File"}
                </p>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}

        {/* Duplicate Images Notice */}
        {duplicateFiles.length > 0 && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <div className="text-xl">⚠️</div>

              <div className="min-w-0 flex-1">
                <h3 className="font-extrabold text-amber-800">
                  Duplicate Images Detected
                </h3>

                <p className="mt-1 text-sm leading-5 text-amber-700">
                  {duplicateFiles.length} image(s) have already been
                  processed before. These images were skipped to
                  prevent duplicate records. Upload different
                  receipts or screenshots to continue.
                </p>

                <div className="mt-3 space-y-2">
                  {duplicateFiles.map((fileName, index) => (
                    <div
                      key={`${fileName}-${index}`}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2"
                    >
                      <span className="min-w-0 truncate text-xs font-bold text-[#62574F]">
                        {fileName}
                      </span>

                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700">
                        Already Recorded
                      </span>
                    </div>
                  ))}
                </div>

                {extractedTransactions.length > 0 && (
                  <p className="mt-3 text-xs font-bold text-amber-800">
                    The remaining new images were successfully extracted.
                  </p>
                )}

                {extractionCompleted &&
                  extractedTransactions.length === 0 && (
                    <p className="mt-3 text-xs font-bold text-amber-800">
                      No new transactions were extracted. You can
                      upload different images to continue.
                    </p>
                  )}
              </div>
            </div>
          </div>
        )}
        {/* Extraction Error */}
        {extractionError && (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {extractionError}
          </div>
        )}

        {/* Extracted Transactions */}
        {extractedTransactions.length > 0 && (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#34302E]">
                Extracted Transactions
              </h3>

              <span className="rounded-full bg-[#E9F2EB] px-3 py-1 text-xs font-bold text-[#527B5C]">
                {extractedTransactions.length} Records
              </span>
            </div>

            <div className="space-y-3">
              {extractedTransactions.map((transaction, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-[#F1EAE5] bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#34302E]">
                        {transaction.merchant || "Unknown Merchant"}
                      </p>

                      <p className="mt-1 text-xs text-[#938983]">
                        {transaction.category} · {transaction.date}
                      </p>
                    </div>

                    <p className="shrink-0 font-extrabold text-[#34302E]">
                      RM {Number(transaction.amount).toFixed(2)}
                    </p>
                  </div>

                  <p className="mt-2 text-xs capitalize text-[#938983]">
                    {transaction.type}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Extract / Continue Button */}
        <button
          type="button"
          onClick={() => {
            if (extractedTransactions.length > 0) {
              sessionStorage.setItem("moneyone_bulk_review_origin", "/capture/upload");
              router.push("/capture/bulk-review");
            } else {
              handleExtract();
            }
          }}
          disabled={
          files.length === 0 ||
          isExtracting ||
          (extractionCompleted &&
            extractedTransactions.length === 0 &&
            files.length > 0)
        }
          className="mt-8 w-full rounded-2xl bg-[#F29979] px-5 py-4 font-extrabold text-white shadow-lg shadow-[#F29979]/20 transition hover:bg-[#E88768] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isExtracting
          ? "✨ AI is extracting transactions..."
          : extractedTransactions.length > 0
            ? "Continue to Review →"
            : extractionCompleted && duplicateFiles.length > 0 && extractedTransactions.length === 0
              ? "✨ Extract New Records"
              : "✨ Extract Transactions"}
        </button>

        <p className="mt-3 text-center text-xs text-[#A49A94]">
          Your records will only be processed after you continue.
        </p>

      </div>
    </main>
  );
}
