"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { pushDataLayer } from "@/lib/analytics";

function detectPageType(pathname: string) {
    if (pathname === "/" || /^\/(ar|en)$/.test(pathname)) return "home";
    if (pathname.includes("/flight-search")) return "search_results";
    if (pathname.includes("/book-now")) return "checkout";
    if (pathname.includes("/trips/")) return "trip_detail";
    if (pathname.includes("/packages")) return "packages";
    if (pathname.includes("/free-ticket")) return "offer";
    if (pathname.includes("/signup")) return "signup";
    return "other";
}

export default function GtmRouteTracker() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }

        const queryString = searchParams.toString();
        pushDataLayer({
            event: "virtual_page_view",
            page: {
                path: pathname + (queryString ? `?${queryString}` : ""),
                title: document.title,
                type: detectPageType(pathname),
                language: pathname.startsWith("/en") ? "en" : "ar",
            },
        });
    }, [pathname, searchParams]);

    return null;
}
