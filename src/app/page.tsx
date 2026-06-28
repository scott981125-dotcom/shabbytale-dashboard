"use client";

import { useSheetsData } from "@/hooks/useSheetsData";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { SectionSkeleton } from "@/components/ui/Skeleton";
import { SalesSection } from "@/components/sections/SalesSection";
import { GoalsSection } from "@/components/sections/GoalsSection";
import { ProductsSection } from "@/components/sections/ProductsSection";
import { CustomersSection } from "@/components/sections/CustomersSection";

export default function Home() {
  const { data, loading, error, refresh } = useSheetsData();

  return (
    <div className="flex flex-col min-h-screen">
      <Header lastUpdated={data?.lastUpdated ?? null} onRefresh={refresh} loading={loading} />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 px-6 py-6 flex flex-col gap-10 max-w-6xl mx-auto w-full">
          {error && <ErrorBanner message={error} onRetry={refresh} />}

          {loading && !data && (
            <>
              <SectionSkeleton />
              <SectionSkeleton />
              <SectionSkeleton />
              <SectionSkeleton />
            </>
          )}

          {data && (
            <>
              <GoalsSection settlements={data.settlements} />
              <SalesSection
                settlements={data.settlements}
                orders={data.orders}
                unitPrices={data.unitPrices}
              />
              <ProductsSection orders={data.orders} unitPrices={data.unitPrices} />
              <CustomersSection orders={data.orders} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
