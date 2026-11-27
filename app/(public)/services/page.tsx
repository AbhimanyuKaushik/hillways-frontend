import { Metadata } from "next";
import { ServicesCatalog } from "@/components/public/ServicesCatalog";
import { Department, Category } from "@/types/api";
import { FadeIn, FloatingBadge } from "@/components/public/MotionWrappers";
import { serverFetch } from "@/lib/api/server";

export const metadata: Metadata = {
  title: "Municipal Services & Categories - HillWays",
  description:
    "Browse all civic services, response times, SLA targets, and service fees managed by HillWays municipal departments.",
  openGraph: {
    title: "City Services Directory - HillWays",
    description:
      "Browse municipal departments and problem categories with guaranteed SLA turnaround times.",
  },
};

async function getServicesData(): Promise<{
  departments: Department[];
  categories: Category[];
}> {
  const [deptsData, catsData] = await Promise.all([
    serverFetch<Department[] | { items: Department[] }>("/departments", {
      revalidate: 300,
      tags: ["departments"],
    }),
    serverFetch<Category[] | { items: Category[] }>("/categories", {
      revalidate: 300,
      tags: ["catalog"],
    }),
  ]);

  const departments: Department[] = Array.isArray(deptsData)
    ? deptsData
    : deptsData?.items || [];
  const categories: Category[] = Array.isArray(catsData)
    ? catsData
    : catsData?.items || [];

  return { departments, categories };
}

export default async function ServicesPage() {
  const { departments, categories } = await getServicesData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-10 w-full">
      {/* Page Header */}
      <div className="space-y-4 max-w-3xl">
        <FadeIn direction="down" duration={0.4}>
          <FloatingBadge className="inline-flex">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider backdrop-blur-xs shadow-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Official Municipal Directory
            </div>
          </FloatingBadge>
        </FadeIn>

        <FadeIn delay={0.1} duration={0.5}>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-[1.15]">
            City Services &{" "}
            <span className="bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              Issue Categories
            </span>
          </h1>
        </FadeIn>

        <FadeIn delay={0.2} duration={0.5}>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
            Explore all active municipal departments, standard turnaround SLAs,
            and priority resolution options. Every category is backed by
            real-time tracking and automated department dispatch.
          </p>
        </FadeIn>
      </div>

      {/* Catalog Component */}
      <ServicesCatalog departments={departments} categories={categories} />
    </div>
  );
}
