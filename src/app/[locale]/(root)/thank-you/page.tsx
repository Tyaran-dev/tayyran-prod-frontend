"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import FlightBookingThankYou from "@/app/components/website/after-booking/BookingConfirm";
import HotelBookingThankYou from "@/app/components/website/after-booking/BookingConfirmHotel";
import BookingFailed from "@/app/components/website/after-booking/BookingFaield";
import OrderProgress from "@/app/components/website/after-booking/OrderProgress";
import { asNumber, pushDataLayer, pushEcommerceEvent } from "@/lib/analytics";

export default function ThankYouPage() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("paymentId");
  const [status, setStatus] = useState<"PENDING" | "CONFIRMED" | "FAILED">(
    "PENDING"
  );
  const [order, setOrder] = useState<any>(null);
  const [emailSent, setEmailSent] = useState(false); // ✅ prevent duplicate emails
  const [bookingType, setBookingType] = useState("");
  const analyticsStatus = useRef<string | null>(null);
  const purchaseSent = useRef(false);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const FrontEndUrl = process.env.NEXT_PUBLIC_FRONTEND_URL;


  useEffect(() => {
    if (!paymentId) return;

    const interval = setInterval(async () => {
      try {
        const res = await axios.post(`${baseUrl}/payment/bookingStatus`, {
          paymentId,
        });
        if (res.data.booking?.booking_type || res.data.order?.bookingType) {
          setBookingType(
            res.data.booking?.booking_type || res.data.order.bookingType
          );
        }
        if (res.data.status === "CONFIRMED") {
          setStatus("CONFIRMED");
          setOrder(res.data);
          clearInterval(interval); // ✅ stop polling
        } else if (res.data.status === "FAILED") {
          setStatus("FAILED");
          if (analyticsStatus.current !== "FAILED") {
            pushDataLayer({
              event: "booking_failed",
              booking: { status: "failed", payment_id: paymentId },
            });
            analyticsStatus.current = "FAILED";
          }
          clearInterval(interval);
        } else if (analyticsStatus.current !== "PENDING") {
          pushDataLayer({
            event: "booking_pending",
            booking: { status: "pending", payment_id: paymentId },
          });
          analyticsStatus.current = "PENDING";
        }
      } catch (err) {
        console.error("Error fetching booking status", err);
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [paymentId, baseUrl]);

  useEffect(() => {
    if (status !== "CONFIRMED" || !order || purchaseSent.current) return;

    const booking = order.booking;
    const savedBooking = order.order;
    const orderData = savedBooking?.orderData;
    const flightOffer = orderData?.data?.flightOffers?.[0];
    const firstSegment = flightOffer?.itineraries?.[0]?.segments?.[0];
    const transactionId = booking?.invoice_id || savedBooking?.invoiceId;

    if (!transactionId) return;

    const storageKey = `tyr_purchase_${transactionId}`;
    if (localStorage.getItem(storageKey)) {
      purchaseSent.current = true;
      return;
    }

    const total = asNumber(
      booking?.total ?? savedBooking?.InvoiceValue ?? flightOffer?.price?.total
    );
    const tax = (flightOffer?.price?.taxes || []).reduce(
      (sum: number, item: { amount?: string | number }) =>
        sum + asNumber(item.amount),
      0
    );
    const origin = firstSegment?.departure?.iataCode;
    const destination = firstSegment?.arrival?.iataCode;
    const departureDate = firstSegment?.departure?.at?.split("T")[0];
    const airline = firstSegment?.carrierCode;
    const itemId =
      origin && destination && departureDate && firstSegment?.number
        ? `${origin}-${destination}|${departureDate}|${airline || "flight"}-${firstSegment.number}`
        : transactionId;

    const queued = pushEcommerceEvent(
      "purchase",
      {
        transaction_id: transactionId,
        value: total,
        tax,
        currency: booking?.currency || flightOffer?.price?.currency || "SAR",
        affiliation: "Tayyran Web",
        items: [
          {
            item_id: itemId,
            item_name:
              origin && destination ? `${origin}-${destination} Flight` : "Flight booking",
            item_category: booking?.booking_type || bookingType || "flight",
            item_brand: airline,
            price: total,
            quantity: 1,
          },
        ],
      },
      {
        booking: {
          booking_id: transactionId,
          booking_type: booking?.booking_type || bookingType || "flight",
          net_revenue: asNumber(savedBooking?.bookingPayload?.adminFees),
          origin,
          destination,
          departure_date: departureDate,
          airline,
          passengers_count: orderData?.data?.travelers?.length || 0,
          payment_method: "myfatoorah",
        },
      }
    );
    if (queued) {
      localStorage.setItem(storageKey, String(Date.now()));
      purchaseSent.current = true;
      console.info("[Tayyran Analytics] purchase queued", {
        transaction_id: transactionId,
        value: total,
        currency: booking?.currency || flightOffer?.price?.currency || "SAR",
        booking_type: booking?.booking_type || bookingType,
      });
    } else {
      console.error("[Tayyran Analytics] purchase was not queued", {
        transaction_id: transactionId,
      });
    }
  }, [status, order, bookingType]);


  // ✅ Separate effect — runs only after order is set and email not sent yet
  useEffect(() => {
    if (status !== "CONFIRMED" || !order || emailSent) {
      return;
    }

    const sendEmail = async () => {
      try {
        // =========================
        // FLIGHT BOOKING
        // =========================
        if (bookingType === "flight") {
          const to =
            order?.order?.orderData?.data?.travelers?.[0]?.contact
              ?.emailAddress;

          if (!to) {
            console.error("Flight customer email not found");
            return;
          }

          await axios.post(`${FrontEndUrl}/api/flights-email`, {
            ticketInfo: order.order,
            to,
          });

          console.log("Flight booking email sent successfully");
          setEmailSent(true);
          return;
        }

        // =========================
        // HOTEL BOOKING
        // =========================
        if (bookingType === "hotel") {
          await axios.post(`${baseUrl}/hotels/send-booking-email`, {
            invoiceId: order.order.invoiceId
          });

          console.log("Hotel booking email sent successfully");
          setEmailSent(true);
          return;
        }

        console.warn("Unknown booking type:", bookingType);
      } catch (err) {
        console.error("Error sending booking email:", err);
      }
    };

    sendEmail();
  }, [status, order, bookingType, emailSent, FrontEndUrl, baseUrl]);
  return (
    <div className="text-center min-h-svh">
      {status === "PENDING" && <OrderProgress />}
      {status === "CONFIRMED" && order && (
        <>
          {bookingType === "flight" && (
            <FlightBookingThankYou order={order.order.orderData} />
          )}

          {bookingType === "hotel" && (
            <HotelBookingThankYou bookingData={order} lng="en" />
          )}
        </>
      )}

      {status === "FAILED" && <BookingFailed />}
    </div>
  );
}
