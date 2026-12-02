import { Suspense, type ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { PageContainer } from "@/components/layout/page-container";
import { TimezoneSyncLoader } from "@/features/settings/timezone-sync-loader";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <Suspense fallback={null}>
        <TimezoneSyncLoader />
      </Suspense>
      <PageContainer>{children}</PageContainer>
    </>
  );
}
