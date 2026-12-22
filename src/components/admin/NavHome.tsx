"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useConfig } from "@payloadcms/ui";

/**
 * Top of the admin sidebar: the FIVE'S logo and a "Dashboard" link, both leading to the dashboard
 * (registered in payload.config.ts → admin.components.beforeNavLinks).
 * The logo used to be a CSS background there, so it could not be clicked.
 */
export default function NavHome() {
  const { config } = useConfig();
  const pathname = usePathname();
  const adminRoute = config?.routes?.admin || "/admin";
  const active = pathname === adminRoute || pathname === `${adminRoute}/`;

  return (
    <div className="fives-nav-home">
      <Link href={adminRoute} className="fives-nav-home__logo" aria-label="FIVE'S: Dashboard" prefetch={false} />
      <Link
        href={adminRoute}
        className={`nav__link${active ? " active" : ""}`}
        aria-current={active ? "page" : undefined}
        prefetch={false}
      >
        {active && <div className="nav__link-indicator" />}
        <span className="nav__link-label">Dashboard</span>
      </Link>
    </div>
  );
}
