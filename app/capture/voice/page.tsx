
"use client";

import { useEffect, useRef, useState } from "react";
import { CaptureNav } from "@/components/moneyone/layout/capture-nav";
import { useRouter } from "next/navigation";

type RecognitionResult = {
  isFinal: boolean;
  0: {
    transcript: string;
  };
};

type RecognitionEvent = {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
};

type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => RecognitionLike;
  webkitSpeechRecognition?: new () => RecognitionLike;
};

export default function VoicePage() {
  const router = useRouter();

  // Fresh recording session: clear any leftover transcript from a
  // previous visit (the user Backed out or left mid-flow). Both the
  // sessionStorage copy and the component state (router cache can
  // revive the latter after Back).
  useEffect(() => {
    sessionStorage.removeItem("moneyone_voice_transcript");
    setTranscript("");
  }, []);

  const recognitionRef = useRef<RecognitionLike | null>(null);
  const baseTranscriptRef = useRef("");

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState("en-MY");
  const [error, setError] = useState("");

  const startListening = () => {
    const speechWindow = window as SpeechWindow;
    const SpeechRecognition =
      speechWindow.SpeechRecognition ||
      speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Speech recognition is not supported by this browser. Please use Chrome or type your transaction below."
      );
      return;
    }

    setError("");

        baseTranscriptRef.current = transcript.trim();

        const recognition = new SpeechRecognition();

        recognition.lang = language;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";

        for (let i = 0; i < event.results.length; i++) {
            const result = event.results[i];
            const spokenText = result[0].transcript;

            if (result.isFinal) {
            finalText += spokenText + " ";
            } else {
            interimText += spokenText + " ";
            }
        }

        const combinedTranscript = [
            baseTranscriptRef.current,
            finalText.trim(),
            interimText.trim(),
        ]
            .filter(Boolean)
            .join(" ");

        setTranscript(combinedTranscript);
        };

    recognition.onerror = () => {
      setIsListening(false);
      setError("Something went wrong. Please try again.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setError("Unable to start recording. Please try again.");
      setIsListening(false);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

    const handleContinue = () => {
    if (!transcript.trim()) return;

    sessionStorage.setItem(
        "moneyone_voice_transcript",
        transcript.trim()
    );

    router.push("/capture/review");
    };

  return (
    <main className="min-h-screen bg-[var(--mo-cream)] px-5 py-8 text-[#34302E] md:px-10 pb-28">
      <div className="mx-auto max-w-[760px]">

        {/* Header */}
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mb-8 text-sm font-bold text-[#938983] transition hover:text-[#F29979]"
        >
          ← Back to Money Island
        </button>

        <div className="mb-8">
          <h1 className="pl-2 text-3xl font-extrabold md:text-4xl">
            Voice Entry
          </h1>
        </div>

        {/* Voice Recorder */}
        <section className="rounded-[28px] border border-[#F1EAE5] bg-white p-6 shadow-[0_8px_30px_rgba(70,50,40,0.05)] md:p-10">

          <div className="text-center">

            <div
              className={`mx-auto flex h-36 w-36 items-center justify-center rounded-full transition-all duration-500 ${
                isListening
                  ? "bg-[#FDF0EA] shadow-[0_0_0_12px_rgba(242,153,121,0.08),0_0_40px_rgba(242,153,121,0.25)]"
                  : "bg-[#FDF0EA] shadow-[0_8px_30px_rgba(242,153,121,0.12)]"
              }`}
            >
              <img
                src="/images/icons/nav-voice.png"
                alt=""
                className="h-20 w-20 object-contain"
              />
            </div>

            <h2 className="mt-7 text-xl font-extrabold">
              {isListening
                ? "I'm listening..."
                : "Ready when you are"}
            </h2>

            <p className="mt-2 text-sm text-[#938983]">
              {isListening
                ? "Speak clearly. Your words will appear below."
                : "Tap the button and tell us about your transaction."}
            </p>

            {/* Language */}
            <div className="mx-auto mt-6 max-w-[220px] text-left">
              <label className="mb-2 block text-xs font-bold text-[#938983]">
                SPEECH LANGUAGE
              </label>

              <select
                value={language}
                disabled={isListening}
                onChange={(event) => setLanguage(event.target.value)}
                className="w-full rounded-xl border border-[#F1EAE5] bg-[#FFFDFC] px-4 py-3 text-sm outline-none focus:border-[#F29979] disabled:opacity-50"
              >
                <option value="en-MY">English</option>
                <option value="ms-MY">Bahasa Melayu</option>
                <option value="zh-CN">Mandarin</option>
              </select>
            </div>

            {/* Record Button */}
            <button
              type="button"
              onClick={
                isListening ? stopListening : startListening
              }
              className={`mt-7 rounded-full px-10 py-4 text-sm font-extrabold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 active:scale-95 ${
                isListening
                  ? "bg-[#62574F]"
                  : "bg-gradient-to-r from-[#F29979] to-[#ED896C]"
              }`}
            >
              {isListening ? "■ Stop Listening" : "● Start Speaking"}
            </button>

          </div>

          {/* Error */}
          {error && (
            <div className="mt-6 rounded-xl bg-[#FFF0EC] p-4 text-sm leading-6 text-[#B56D5B]">
              {error}
            </div>
          )}

          {/* Transcript */}
          <div className="mt-9 border-t border-[#F1EAE5] pt-7">

            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm font-extrabold">
                Your Transcript
              </label>

              <span className="text-xs text-[#AAA09A]">
                {transcript.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>

            <textarea
              value={transcript}
              onChange={(event) => setTranscript(event.target.value)}
              disabled={isListening}
              placeholder="Your spoken transaction will appear here... You can also type directly."
              rows={5}
              className="w-full resize-none rounded-2xl border border-[#F1EAE5] bg-[#FFFDFC] p-4 text-sm leading-7 outline-none transition focus:border-[#F29979]"
            />


          </div>

          {/* Continue */}
          <button
            type="button"
            disabled={!transcript.trim() || isListening}
            onClick={handleContinue}
            className="mt-6 w-full rounded-full bg-gradient-to-r from-[#F29979] to-[#ED896C] py-4 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(242,153,121,0.25)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            Continue to Review →
          </button>

        </section>

        {/* Example Prompts */}
        <section className="mt-8">
          <h3 className="mb-4 text-sm font-extrabold">
            Not sure what to say? Try these:
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              "I spent RM 18.50 on lunch today.",
              "I received RM 500 from my part-time job.",
              "I topped up RM 50 into Touch 'n Go.",
              "I got a RM 20 refund from Shopee.",
            ].map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setTranscript(example)}
                className="rounded-2xl border border-[#F1EAE5] bg-white p-4 text-left text-sm leading-6 text-[#746B65] transition hover:border-[#F29979] hover:bg-[#FDF0EA]/50"
              >
                “{example}”
              </button>
            ))}
          </div>
        </section>

      </div>
          <CaptureNav />
    </main>
  );
}
 