import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "../../api";
import MyBookings from "./MyBookings";

vi.mock("../../api", () => ({ apiGet: vi.fn() }));

const BOOKING = {
    reference_code: "KT-2027-0001",
    status: "confirmed",
    status_label: "Confirmed",
    event_date: "2027-02-20",
    event_start_time: "14:00:00",
    event_location: "Clark, Pampanga",
    package_name: "100 cups",
    cups: 100,
};

function renderPage() {
    render(
        <MemoryRouter>
            <MyBookings />
        </MemoryRouter>
    );
}

describe("My bookings", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("lists my requests with their status", async () => {
        apiGet.mockResolvedValueOnce([BOOKING]);
        renderPage();

        expect(await screen.findByText("KT-2027-0001")).toBeInTheDocument();
        expect(screen.getByText("Confirmed")).toBeInTheDocument();
    });

    it("shows a friendly message when there are no requests", async () => {
        apiGet.mockResolvedValueOnce([]);
        renderPage();

        expect(await screen.findByText(/haven't sent any booking requests/i)).toBeInTheDocument();
    });

    it("offers a retry when loading fails", async () => {
        apiGet.mockRejectedValueOnce(new Error("offline"));
        renderPage();

        expect(await screen.findByRole("button", { name: "Try again" })).toBeInTheDocument();
    });
});