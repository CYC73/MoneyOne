
"use client";

import { useState, Suspense } from "react";
import type { ReactNode } from "react";
import { DesktopSidebar } from "./desktop-sidebar";
import { MobileNavigation } from "./mobile-navigation";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const [isCaptureOpen, setIsCaptureOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div
      className="group min-h-screen bg-[var(--mo-cream)]"
      data-sidebar-collapsed={isSidebarCollapsed}
    >
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        {/* Desktop Sidebar */}
        <DesktopSidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() =>
            setIsSidebarCollapsed(!isSidebarCollapsed)
          }
          onCaptureClick={() => setIsCaptureOpen(true)}
        />

        {/* Main Content */}
        <div className="min-w-0 flex-1 pb-28 transition-all duration-300 lg:pb-8">
          {children}
        </div>
      </div>

      {/* Mobile Navigation + Capture */}
      <Suspense fallback={null}>
        <MobileNavigation
          isCaptureOpen={isCaptureOpen}
          onCaptureOpenChange={setIsCaptureOpen}
        />
      </Suspense>
    </div>
  );
}
