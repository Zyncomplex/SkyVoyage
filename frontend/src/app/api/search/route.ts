import { Duffel } from "@duffel/api";
import { NextResponse } from "next/server";

const duffel = new Duffel({
    token: process.env.DUFFEL_ACCESS_TOKEN || "",
});

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Default search parameters if not provided
        const searchParams = {
            slices: body.slices || [
                {
                    origin: "LHR",
                    destination: "JFK",
                    departure_date: "2026-03-01",
                },
            ],
            passengers: body.passengers || [{ type: "adult" }],
            cabin_class: body.cabin_class || "economy",
            return_offers: true,
        };

        const response = await duffel.offerRequests.create(searchParams);

        // Normalize the offers
        const normalizedOffers = response.data.offers.map((offer: any) => ({
            id: offer.id,
            airlineName: offer.owner.name,
            airlineLogo: offer.owner.logo_symbol_url || "",
            totalAmount: offer.total_amount,
            totalCurrency: offer.total_currency,
            expiresAt: offer.expires_at,
            slices: offer.slices.map((slice: any) => ({
                origin: slice.origin.iata_code,
                destination: slice.destination.iata_code,
                departureTime: slice.segments[0]?.departing_at || "",
                arrivalTime: slice.segments[slice.segments.length - 1]?.arriving_at || "",
                duration: slice.duration || "",
                segments: slice.segments.map((segment: any) => ({
                    airline: segment.operating_carrier?.name || segment.marketing_carrier?.name || "Multiple Airlines",
                    flightNumber: segment.operating_carrier_flight_number || segment.marketing_carrier_flight_number,
                    origin: segment.origin.iata_code,
                    destination: segment.destination.iata_code,
                    departureTime: segment.departing_at,
                    arrivalTime: segment.arriving_at,
                })),
            })),
        }));

        return NextResponse.json(normalizedOffers);
    } catch (error: any) {
        console.error("Duffel API Error:", error);
        return NextResponse.json(
            { error: "Failed to fetch flight offers", details: error.errors || error.message },
            { status: 500 }
        );
    }
}
