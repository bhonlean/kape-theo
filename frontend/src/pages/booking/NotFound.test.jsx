import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import NotFound from "./NotFound";

function renderPage() {
    render(
        <MemoryRouter>
            <NotFound />
        </MemoryRouter>
    );
}

describe("NotFound", () => {
    it("sets the page title", () => {
        renderPage();

        expect(document.title).toBe("Page not found | Kape Theo");
    });

    it("offers a way back home", () => {
        renderPage();

        expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
    });
});