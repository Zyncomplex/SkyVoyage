import { duffel, handleDuffelError } from "../config/duffel.js";
// Types will be refined once import paths are resolved for ESM
// import type { CreateOfferRequest, Offer } from "@duffel/api";

/**
 * Interface for normalized flight offer
 */
export interface NormalizedOffer {
    id: string;
    airlineName: string;
    airlineLogo: string;
    totalAmount: string;
    totalCurrency: string;
    slices: Array<{
        origin: string;
        destination: string;
        departureTime: string;
        arrivalTime: string;
        duration: string;
        segments: Array<{
            airline: string;
            flightNumber: string;
            origin: string;
            destination: string;
            departureTime: string;
            arrivalTime: string;
        }>;
    }>;
    expiresAt: string;
}

/**
 * Searches for flight offers using Duffel API
 */
export const searchFlights = async (searchParams: any) => {
    try {
        const response = (await duffel.offerRequests.create({
            ...searchParams,
            return_offers: true,
        })) as any;
        return response.data.offers.map(normalizeOffer);
    } catch (error: any) {
        const handledError = handleDuffelError(error);
        return { error: true, details: handledError };
    }
};

/**
 * Normalizes Duffel Offer data into a format suitable for the frontend
 */
const normalizeOffer = (offer: any): NormalizedOffer => {
    return {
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
    };
};
