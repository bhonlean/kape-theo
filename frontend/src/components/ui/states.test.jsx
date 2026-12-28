import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorState from "./ErrorState";
import LoadingMessage from "./LoadingMessage";

describe("LoadingMessage", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it("shows the slow-server notice only after the delay", () => {
        vi.useFakeTimers();
        render(<LoadingMessage text="Loading packages…" slowAfterMs={4000} />);

        expect(screen.getByText("Loading packages…")).toBeInTheDocument();
        expect(screen.queryByText(/taking longer than usual/i)).not.toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(4000);
        });

        expect(screen.getByText(/taking longer than usual/i)).toBeInTheDocument();
    });
});

describe("ErrorState", () => {
    it("calls onRetry when Try again is clicked", async () => {
        const onRetry = vi.fn();
        render(<ErrorState message="Oops" onRetry={onRetry} />);

        await userEvent.click(screen.getByRole("button", { name: "Try again" }));

        expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it("hides the button when there is nothing to retry", () => {
        render(<ErrorState message="Oops" />);

        expect(screen.getByText("Oops")).toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
});