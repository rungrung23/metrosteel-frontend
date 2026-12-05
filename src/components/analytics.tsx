"use client";

import Script from "next/script";
import { useEffect } from "react";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-52CVQHG";
const ENABLE_ANALYTICS = process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true";

declare global {
  interface Window { dataLayer: Record<string, unknown>[]; }
}

export default function Analytics() {
  useEffect(() => {
    if (!ENABLE_ANALYTICS) return;
    const trackWhatsApp = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a") as HTMLAnchorElement | null;
      if (!anchor || !/wa\.me|api\.whatsapp\.com/i.test(anchor.href)) return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: "whatsapp_click",
        link_url: anchor.href,
        link_text: (anchor.innerText || anchor.getAttribute("aria-label") || "WhatsApp").trim(),
        page_path: window.location.pathname,
      });
    };
    document.addEventListener("click", trackWhatsApp);
    return () => document.removeEventListener("click", trackWhatsApp);
  }, []);

  if (!ENABLE_ANALYTICS) return null;

  return <>
    <Script id="gtm-init" strategy="beforeInteractive">{`
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
    `}</Script>
    <Script id="gtm-loader" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
  </>;
}
