import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "../../api";
import ProductDetail from "./ProductDetail";
import { CartProvider } from "../../context/CartContext";

vi.mock("../../api", () => ({ apiGet: vi.fn() }));

const PRODUCT = {
    name: "House Blend",
    image: null,
    description: "",
    in_stock: true,
    variants: [
        { id: 1, name: "250g", price: "250.00", in_stock: true },
        { id: 2, name: "500g", price: "480.00", in_stock: true },
        { id: 3, name: "1kg", price: "900.00", in_stock: false },
    ],
};

function renderPage() {
    render(
        <CartProvider>
            <MemoryRouter initialEntries={["/shop/products/house-blend"]}>
                <Routes>
                    <Route path="/shop/products/:slug" element={<ProductDetail />} />
                </Routes>
            </MemoryRouter>
        </CartProvider>
    );
}

describe("Product detail", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        localStorage.clear();
    });
    afterEach(cleanup);

    it("updates the price when another option is picked", async () => {
        apiGet.mockResolvedValue(PRODUCT);
        renderPage();

        fireEvent.click(await screen.findByLabelText("500g"));

        expect(screen.getByText(/480\.00/)).toBeInTheDocument();
    });

    it("disables sold-out options", async () => {
        apiGet.mockResolvedValue(PRODUCT);
        renderPage();

        expect(await screen.findByLabelText(/1kg/)).toBeDisabled();
    });

    it("shows not found for a missing product", async () => {
        apiGet.mockRejectedValue({ status: 404 });
        renderPage();

        expect(await screen.findByText("Product not found")).toBeInTheDocument();
    });

    it("adds the selected option to the cart", async () => {
        apiGet.mockResolvedValue(PRODUCT);
        renderPage();

        fireEvent.click(await screen.findByLabelText("500g"));
        fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));

        expect(JSON.parse(localStorage.getItem("kape_cart"))).toEqual([
            { variantId: 2, quantity: 1 },
        ]);
    });
});