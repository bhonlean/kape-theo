import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet, apiPost } from "../../api";
import { toDateInputValue } from "../../utils/format";
import Book from "./Book";

vi.mock("../../api", () => ({ apiGet: vi.fn(), apiPost: vi.fn() }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: null }) }));

const PACKAGES = [
    { id: 1, name: "100 cups", description: "", cups: 100, price: "9500.00", is_custom: false },
    { id: 2, name: "Custom budget", description: "", cups: null, price: null, is_custom: true },
];

function mockApi(unavailable = []) {
    apiGet.mockImplementation((path) => {
        if (path.endsWith("/packages/")) return Promise.resolve(PACKAGES);
        if (path.endsWith("/settings/")) {
            return Promise.resolve({
                min_lead_time_days: 14,
                deposit_text: "",
                travel_area_text: "",
            });
        }
        if (path.endsWith("/unavailable-dates/")) return Promise.resolve(unavailable);
        return Promise.reject(new Error(`Unexpected request: ${path}`));
    });
}

function futureDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return toDateInputValue(date);
}

async function renderForm(unavailable = []) {
    mockApi(unavailable);
    render(
        <MemoryRouter>
            <Book />
        </MemoryRouter>
    );
    await screen.findByRole("heading", { name: "Event details" });
}

function fillEvent(date) {
    fireEvent.change(screen.getByLabelText("Event date"), { target: { value: date } });
    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "14:00" } });
    fireEvent.change(screen.getByLabelText("Event location"), {
        target: { value: "Clark, Pampanga" },
    });
}

function fillDetails() {
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Test Customer" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText("Phone number"), { target: { value: "09170000000" } });
}

const clickNext = () => userEvent.click(screen.getByRole("button", { name: "Next" }));

async function reachReviewStep(date) {
    fillEvent(date);
    await clickNext();
    await userEvent.click(screen.getByRole("radio", { name: /100 cups/i }));
    await clickNext();
    fillDetails();
    await clickNext();
    await screen.findByRole("heading", { name: "Review your request" });
}

describe("Book form", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("shows friendly errors when step 1 is empty", async () => {
        await renderForm();
        await clickNext();

        expect(screen.getByText("Please choose your event date.")).toBeInTheDocument();
        expect(screen.getByText("Please enter the start time.")).toBeInTheDocument();
        expect(screen.getByText("Please tell us where the event is.")).toBeInTheDocument();
    });

    it("rejects a date inside the lead time", async () => {
        await renderForm();
        fillEvent(futureDate(3));
        await clickNext();

        expect(screen.getByText(/on or after/i)).toBeInTheDocument();
    });

    it("rejects a date that is already unavailable", async () => {
        const taken = futureDate(30);
        await renderForm([taken]);
        fillEvent(taken);
        await clickNext();

        expect(screen.getByText(/not available/i)).toBeInTheDocument();
    });

    it("sends the request data to the API", async () => {
        const date = futureDate(30);
        await renderForm();
        await reachReviewStep(date);

        apiPost.mockResolvedValueOnce({
            reference_code: "KT-2027-0001",
            event_date: date,
            event_start_time: "14:00:00",
            customer_email: "test@example.com",
        });
        await userEvent.click(screen.getByRole("button", { name: "Send request" }));

        await waitFor(() => expect(apiPost).toHaveBeenCalledTimes(1));
        expect(apiPost).toHaveBeenCalledWith(
            "/api/bookings/requests/",
            expect.objectContaining({
                package: 1,
                event_date: date,
                customer_email: "test@example.com",
            })
        );
    });

    it("goes back to step 1 when the server rejects the date", async () => {
        const date = futureDate(30);
        await renderForm();
        await reachReviewStep(date);

        apiPost.mockRejectedValueOnce({
            data: { event_date: ["Sorry, that date is not available. Please choose another date."] },
        });
        await userEvent.click(screen.getByRole("button", { name: "Send request" }));

        expect(await screen.findByText(/that date is not available/i)).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Event details" })).toBeInTheDocument();
    });
});