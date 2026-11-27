"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Department, Category } from "@/types/api";
import { useDebounce } from "@/hooks/useDebounce";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { FadeIn, HoverLiftCard } from "@/components/public/MotionWrappers";

interface ServicesCatalogProps {
  departments: Department[];
  categories: Category[];
}

// Department fleet and operations showcase with curated Unsplash imagery
const departmentFleets = [
  {
    name: "Roads & Infrastructure",
    subtitle: "Pavement Paving & Structural Integrity",
    image:
      "https://imgs.search.brave.com/qX0jv0x5xZTHNmw_t4En34fk1_BnzR5Xi_q11sR8ASo/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93d3cu/cHJvY29yZS5jb20v/bGlicmFyeS93cC1j/b250ZW50L3VwbG9h/ZHMvMjAyNC8wMS9S/b2FkX1dvcmtfQ29u/c3RydWN0aW9uLTc2/OHgzODQucG5n",
    fleet:
      "Cold-mix asphalt patch trucks, steamrollers, digital asphalt density scanners",
    crews: "6 Active Response Squads",
    avgSpeed: "28.5 Hours",
    targetSla: "48h Standard",
  },
  {
    name: "Waste & Sanitation",
    subtitle: "Urban Cleanliness & Bulk Debris Removal",
    image:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80",
    fleet:
      "Hydraulic compactor trucks, high-pressure street washers, sanitizing sprayers",
    crews: "8 Active Collection Squads",
    avgSpeed: "4.2 Hours",
    targetSla: "24h Standard",
  },
  {
    name: "Drainage & Water",
    subtitle: "Stormwater Drainage & Water Main Security",
    image:
      "https://i.ibb.co.com/FkWg6BkV/joseph-sullan-e-Wj-O2wr-GW5k-unsplash.jpg",
    fleet:
      "Vacuum suction tankers, acoustic leak detectors, submersible sludge pumps",
    crews: "4 Hydraulic Crew Units",
    avgSpeed: "3.8 Hours",
    targetSla: "24h Standard",
  },
  {
    name: "Restoration & Safety",
    subtitle: "Hazard Mitigation & Streetlight Power",
    image:
      "https://i.ibb.co.com/cSJms4vj/pixel-shot-k6j-CLw-THc9-I-unsplash.jpg",
    fleet:
      "Aerial bucket trucks, high-torque hydraulic chainsaws, wood chippers",
    crews: "5 Emergency Units",
    avgSpeed: "14.5 Hours",
    targetSla: "36h Standard",
  },
];

export function ServicesCatalog({
  departments,
  categories,
}: ServicesCatalogProps) {
  const [selectedDept, setSelectedDept] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery, 250);
  const [calcDept, setCalcDept] = useState<string>("Roads");
  const [calcPriority, setCalcPriority] = useState<boolean>(false);

  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      // Department filter
      if (selectedDept !== "ALL" && cat.departmentId !== selectedDept) {
        return false;
      }
      // Search query
      if (debouncedQuery.trim()) {
        const q = debouncedQuery.toLowerCase();
        const deptName =
          departments.find((d) => d.id === cat.departmentId)?.name ||
          cat.department?.name ||
          "";
        const nameMatch = cat.name.toLowerCase().includes(q);
        const descMatch = cat.description?.toLowerCase().includes(q);
        const deptMatch = deptName.toLowerCase().includes(q);
        return nameMatch || descMatch || deptMatch;
      }
      return true;
    });
  }, [categories, departments, selectedDept, debouncedQuery]);

  return (
    <div className="space-y-14">
      {/* 1. Department Fleet & Operations Showcase */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-primary uppercase tracking-widest block">
              Municipal Readiness
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Department Operations & Equipment Fleet
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {departmentFleets.map((dept, idx) => (
            <HoverLiftCard key={idx} className="h-full">
              <div className="rounded-2xl border bg-card overflow-hidden shadow-xs hover:border-primary/40 transition-all flex flex-col justify-between h-full">
                <div>
                  <div className="relative h-44 w-full">
                    <Image
                      src={dept.image}
                      alt={dept.name}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <span className="text-[10px] font-mono text-emerald-300 font-bold uppercase tracking-wider block">
                        {dept.targetSla}
                      </span>
                      <h3 className="font-bold text-sm tracking-tight">
                        {dept.name}
                      </h3>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {dept.fleet}
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-border/50">
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">
                          Avg Turnaround
                        </span>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {dept.avgSpeed}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-semibold">
                          Field Crews
                        </span>
                        <span className="font-bold text-foreground">
                          {dept.crews}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </HoverLiftCard>
          ))}
        </div>
      </div>

      {/* 3. Search and Quick Department Filters */}
      <div className="space-y-6">
        {/* Categories Grid */}
        {filteredCategories.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 border rounded-2xl bg-card space-y-3"
          >
            <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <h3 className="font-semibold text-lg text-foreground">
              No matching categories found
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Try adjusting your search query or department filter to see
              available civic services.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedDept("ALL");
                setSearchQuery("");
              }}
              className="text-xs text-primary font-medium hover:underline cursor-pointer pt-2"
            >
              Reset Filters
            </button>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredCategories.map((cat, index) => {
                const isPaid = !!cat.basePrice && parseFloat(cat.basePrice) > 0;
                const deptName =
                  departments.find((d) => d.id === cat.departmentId)?.name ||
                  cat.department?.name ||
                  "Municipal";
                return (
                  <motion.div
                    key={cat.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min(index * 0.05, 0.3),
                    }}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    className="h-full"
                  >
                    <Card className="flex flex-col justify-between h-full hover:shadow-lg hover:border-primary/40 transition-all border bg-card/90">
                      <CardHeader className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            variant="outline"
                            className="text-[11px] font-medium bg-muted/40"
                          >
                            {deptName}
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                            <svg
                              className="h-3 w-3"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                            >
                              <circle cx="12" cy="12" r="10" />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>
                            {cat.slaHours
                              ? `${cat.slaHours}h SLA`
                              : "Standard SLA"}
                          </span>
                        </div>
                        <CardTitle className="text-xl font-bold tracking-tight text-foreground">
                          {cat.name}
                        </CardTitle>
                        <CardDescription className="text-sm line-clamp-2 leading-relaxed">
                          {cat.description ||
                            "General municipal maintenance and service request category."}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="pt-2">
                        <div className="flex items-center justify-between text-xs py-2.5 px-3 rounded-xl bg-muted/40 border border-border/50">
                          <span className="text-muted-foreground font-medium">
                            Service Fee
                          </span>
                          <span className="font-bold text-foreground">
                            {isPaid ? `$${cat.basePrice}` : "Free / Standard"}
                          </span>
                        </div>
                      </CardContent>

                      <CardFooter className="pt-2 border-t">
                        <Link
                          href={`/login?next=/dashboard/complaints/new`}
                          className={`${buttonVariants({ variant: "default", size: "sm" })} w-full justify-center gap-1.5 cursor-pointer shadow-xs hover:scale-[1.01] active:scale-[0.99] transition-transform`}
                        >
                          <span>Report This Problem</span>
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M5 12h14M12 5l7 7-7 7" />
                          </svg>
                        </Link>
                      </CardFooter>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* 4. Municipal Citizen Guarantee Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t">
        <div className="p-4 rounded-2xl bg-card border space-y-1.5">
          <span className="text-base">📸</span>
          <h4 className="font-bold text-sm text-foreground">
            Photo Verification
          </h4>
          <p className="text-xs text-muted-foreground">
            Closeout photos required before any ticket can be marked resolved.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-card border space-y-1.5">
          <span className="text-base">🚨</span>
          <h4 className="font-bold text-sm text-foreground">
            Automated Escalation
          </h4>
          <p className="text-xs text-muted-foreground">
            Overdue issues escalate directly to senior municipal directors.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-card border space-y-1.5">
          <span className="text-base">🔄</span>
          <h4 className="font-bold text-sm text-foreground">Right to Reopen</h4>
          <p className="text-xs text-muted-foreground">
            Unsatisfied with field quality? Reopen tickets anytime with 1 click.
          </p>
        </div>
      </div>
    </div>
  );
}
