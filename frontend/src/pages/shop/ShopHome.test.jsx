import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "../../api";
import ShopHome from "./ShopHome";

vi.mock("../../api", () => ({ apiGet: vi.fn() }));

const MUG = {
    slug: "enamel-mug",
    name: "Enamel Mug",
    image: null,
    from_price: "350.00",
    in_stock: false,
};

function mockApi(products) {
    apiGet.mockImplementation((path) =>
        Promise.resolve(path.includes("categories") ? [] : products)
    );
}

function renderPage(url = "/shop") {
    render(
        <MemoryRouter initialEntries={[url]}>
            <ShopHome />
        </MemoryRouter>
    );
}

describe("Shop home", () => {
    beforeEach(() => vi.resetAllMocks());
    afterEach(cleanup);

    it("lists products with price and sold-out state", async () => {
        mockApi([MUG]);
        renderPage();

        expect(await screen.findByText("Enamel Mug")).toBeInTheDocument();
        expect(screen.getByText(/350\.00/)).toBeInTheDocument();
        expect(screen.getByText("Sold out")).toBeInTheDocument();
    });

    it("asks for the category in the URL", async () => {
        mockApi([MUG]);
        renderPage("/shop?category=mugs");

        await screen.findByText("Enamel Mug");
        expect(apiGet).toHaveBeenCalledWith("/api/shop/products/?category=mugs");
    });

    it("shows a message when empty", async () => {
        mockApi([]);
        renderPage();

        expect(await screen.findByText("No products here yet.")).toBeInTheDocument();
    });

    it("can retry after a failure", async () => {
        apiGet.mockRejectedValue(new Error("offline"));
        renderPage();
        const button = await screen.findByRole("button", { name: "Try again" });

        mockApi([MUG]);
        fireEvent.click(button);

        expect(await screen.findByText("Enamel Mug")).toBeInTheDocument();
    });
});