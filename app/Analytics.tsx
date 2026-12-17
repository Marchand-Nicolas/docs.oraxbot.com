"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/react";

export default function Analytics() {
  return (
    <VercelAnalytics
      beforeSend={(event) =>
        /(?:^|;\s*)exclude_analytics=true(?:;|$)/.test(document.cookie) ? null : event
      }
    />
  );
}
