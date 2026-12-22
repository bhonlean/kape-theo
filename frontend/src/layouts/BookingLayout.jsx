import { Outlet } from "react-router-dom";
import SiteHeader from "../components/layout/SiteHeader";
import SiteFooter from "../components/layout/SiteFooter";
import FloatingMessenger from "../components/layout/FloatingMessenger";

export default function BookingLayout() {
    return (
        <div className="app-shell">
            <SiteHeader
                area="booking"
                cta={{ label: "Book your event", to: "/book" }}
            />
            <main className="container page">
                <Outlet />
            </main>
            <SiteFooter />
            <FloatingMessenger />
            <SiteFooter />
        </div>
    );
}