import { Outlet } from "react-router-dom";
import SiteHeader from "../components/layout/SiteHeader";
import SiteFooter from "../components/layout/SiteFooter";
import DemoBanner from "../components/layout/DemoBanner";

export default function WalletLayout() {
    return (
        <div className="app-shell">
            <SiteHeader area="wallet" />
            <DemoBanner />
            <main className="container page">
                <Outlet />
            </main>
            <SiteFooter />
        </div>
    );
}