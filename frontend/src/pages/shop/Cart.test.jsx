import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiPost } from "../../api";
import { CartProvider } from "../../context/CartContext";
import Cart from "./Cart";

vi.mock("../../api", () => ({ apiPost: vi.fn() }));

const LINE = {
    variant_id: 1,
    product_name: "House Blend",
    variant_name: "250g",
    unit_price: "250.00",
    issue: null,
};

function renderCart(items = [{ variantId: 1, quantity: 2 }]) {
    localStorage.setItem("kape_cart", JSON.stringify(items));
    render(
        <CartProvider>
            <MemoryRouter>
                <Cart />
            </MemoryRouter>
        </CartProvider>
    );
}

const saved = () => JSON.parse(localStorage.getItem("kape_cart"));

describe("Cart", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        localStorage.clear();
        apiPost.mockResolvedValue({ lines: [LINE], total: "500.00" });
    });
    afterEach(cleanup);

    it("shows an empty message without calling the API", () => {
        renderCart([]);
        expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
        expect(apiPost).not.toHaveBeenCalled();
    });

    it("shows the total from the server", async () => {
        renderCart();
        expect(await screen.findByText(/Total:.*500\.00/)).toBeInTheDocument();
    });

    it("asks for a new quote when the quantity changes", async () => {
        renderCart();
        fireEvent.click(await screen.findByLabelText("Add one House Blend 250g"));

        await waitFor(() =>
            expect(apiPost).toHaveBeenLastCalledWith("/api/shop/cart/quote/", {
                items: [{ variant_id: 1, quantity: 3 }],
            })
        );
    });

    it("offers to lower a quantity above stock", async () => {
        apiPost.mockResolvedValue({
            lines: [{ ...LINE, issue: "insufficient_stock", stock_left: 1 }],
            total: "0.00",
        });
        renderCart();
        fireEvent.click(await screen.findByRole("button", { name: "Change to 1" }));

        expect(saved()).toEqual([{ variantId: 1, quantity: 1 }]);
    });

    it("offers a retry when the check fails", async () => {
        apiPost.mockRejectedValue(new Error("offline"));
        renderCart();
        expect(await screen.findByRole("button", { name: "Try again" })).toBeInTheDocument();
    });
});