export type DataLayerEvent = Record<string, unknown>;

declare global {
    interface Window {
        dataLayer?: DataLayerEvent[];
    }
}

export function pushDataLayer(event: DataLayerEvent) {
    if (typeof window === "undefined") return false;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(event);
    console.info("[Tayyran Analytics] dataLayer event queued", {
        event: event.event || "ecommerce_reset",
        booking_id: (event.booking as Record<string, unknown> | undefined)?.booking_id,
        transaction_id: (event.ecommerce as Record<string, unknown> | undefined)?.transaction_id,
    });
    return true;
}

export function pushEcommerceEvent(
    event: string,
    ecommerce: Record<string, unknown>,
    extra: Record<string, unknown> = {}
) {
    pushDataLayer({ ecommerce: null });
    return pushDataLayer({ event, ecommerce, ...extra });
}

export function asNumber(value: unknown, fallback = 0) {
    const number = typeof value === "number" ? value : Number(value);
    return Number.isFinite(number) ? number : fallback;
}
