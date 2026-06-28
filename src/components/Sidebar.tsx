"use client";

import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "goals", label: "목표 대비 달성률" },
  { id: "sales", label: "매출·정산 현황" },
  { id: "products", label: "상품별 성과" },
  { id: "customers", label: "재구매·고객 현황" },
];

export function Sidebar() {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    const updateActive = () => {
      const probeY = window.innerHeight * 0.3;
      let current = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probeY) {
          current = s.id;
        }
      }
      setActive(current);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  return (
    <nav className="hidden md:flex flex-col gap-1 w-[178px] shrink-0 px-3 pt-3 pb-6 sticky top-[var(--header-height)] self-start h-[calc(100vh-var(--header-height))]">
      {SECTIONS.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          className={`border-l-2 px-3 py-2 text-sm font-semibold transition-colors ${
            active === s.id
              ? "border-accent text-foreground"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          {s.label}
        </a>
      ))}
    </nav>
  );
}
