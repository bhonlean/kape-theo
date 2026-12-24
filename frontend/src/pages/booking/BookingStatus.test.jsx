import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiPost } from "../../api";
import BookingStatus from "./BookingStatus";

vi.mock("../../api", () => ({ apiPost: vi.fn() }));

const BOOKING = {
    reference_code: "KT-2027-0001",
    status: "pending",
    status_label: "Pending",
    event_date: "2027-02-20",
    event_start_time: "14:00:00",
    event_location: "Clark, Pampanga",
    package_name: "100 cups",
    cups: 100,
};

function renderPage(state) {
    render(
        <MemoryRouter initialEntries={[{ pathname: "/booking-status", state }]}>
            <BookingStatus />
        </MemoryRouter>
    );
}

describe("Booking status lookup", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("asks for both fields before looking anything up", async () => {
        renderPage();
        await userEvent.click(screen.getByRole("button", { name: "Check status" }));

        expect(screen.getByText("Please enter your reference code.")).toBeInTheDocument();
        expect(screen.getByText("Please enter the email you used.")).toBeInTheDocument();
        expect(apiPost).not.toHaveBeenCalled();
    });

    it("shows the request status when the details match", async () => {
        apiPost.mockResolvedValueOnce(BOOKING);
        renderPage();

        await userEvent.type(screen.getByLabelText("Reference code"), "KT-2027-0001");
        await userEvent.type(screen.getByLabelText("Email"), "test@example.com");
        await userEvent.click(screen.getByRole("button", { name: "Check status" }));

        expect(await screen.findByText("Pending")).toBeInTheDocument();
        expect(screen.getByText("KT-2027-0001")).toBeInTheDocument();
        expect(apiPost).toHaveBeenCalledWith("/api/bookings/requests/lookup/", {
            reference_code: "KT-2027-0001",
            email: "test@example.com",
        });
    });

    it("shows the not-found message for wrong details", async () => {
        apiPost.mockRejectedValueOnce({
            status: 404,
            data: { detail: "We couldn't find a request with those details." },
        });
        renderPage();

        await userEvent.type(screen.getByLabelText("Reference code"), "KT-2027-9999");
        await userEvent.type(screen.getByLabelText("Email"), "test@example.com");
        await userEvent.click(screen.getByRole("button", { name: "Check status" }));

        expect(
            await screen.findByText("We couldn't find a request with those details.")
        ).toBeInTheDocument();
    });

    it("prefills the form when it opens from the success page", () => {
        renderPage({ reference_code: "KT-2027-0001", email: "test@example.com" });

        expect(screen.getByLabelText("Reference code")).toHaveValue("KT-2027-0001");
        expect(screen.getByLabelText("Email")).toHaveValue("test@example.com");
    });
});