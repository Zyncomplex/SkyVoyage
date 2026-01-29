import { Duffel } from "@duffel/api";
import dotenv from "dotenv";

dotenv.config();

const accessToken = process.env.DUFFEL_ACCESS_TOKEN;

if (!accessToken) {
    console.warn("DUFFEL_ACCESS_TOKEN is not set in .env file.");
}

export const duffel = new Duffel({
    token: accessToken || "",
});

/**
 * Helper to handle Duffel API errors gracefully
 */
export const handleDuffelError = (error: any) => {
    if (error.errors) {
        console.error("Duffel API Error:", JSON.stringify(error.errors, null, 2));
        return error.errors;
    }
    console.error("Unexpected Error:", error);
    return [{ message: "An unexpected error occurred." }];
};
