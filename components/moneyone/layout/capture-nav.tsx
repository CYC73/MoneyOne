
"use client";

import { useState, Suspense } from "react";
import { MobileNavigation } from "@/components/moneyone/layout/mobile-navigation";

// Mobile-only bottom navigation for the capture flow pages. These pages
// are minimal by design (no AppShell), but users should never be stuck
// behind repeated Back presses. Desktop keeps the Back button only.
export function CaptureNav() {
  const [isCaptureOpen, setIsCaptureOpen] = useState(false);

  return (
    <Suspense fallback={null}>
      <MobileNavigation
        isCaptureOpen={isCaptureOpen}
        onCaptureOpenChange={setIsCaptureOpen}
      />
    </Suspense>
  );
}