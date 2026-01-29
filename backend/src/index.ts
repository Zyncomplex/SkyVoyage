import { duffel, handleDuffelError } from "./config/duffel.js";
import { searchFlights } from "./api/search.js";

async function testSearch() {
    console.log("Testing SkyVoyage Flight Search...");

    const searchParams = {
        slices: [
            {
                origin: "LHR",
                destination: "JFK",
                departure_date: "2026-03-01",
            },
        ],
        passengers: [{ type: "adult" }],
        cabin_class: "economy" as const,
    };

    try {
        const results = await searchFlights(searchParams);
        if (results && !results.error) {
            console.log(`Successfully retrieved ${results.length} flight offers!`);
            if (results.length > 0) {
                console.log("First Offer Sample:", JSON.stringify(results[0], null, 2));
            }
        } else {
            console.error("Search failed with errors:", JSON.stringify(results?.details || results, null, 2));
        }
    } catch (error) {
        handleDuffelError(error);
    }
}

testSearch();
