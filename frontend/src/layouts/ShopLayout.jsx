import { Outlet } from "react-router-dom";
import SiteHeader from "../components/layout/SiteHeader";
import SiteFooter from "../components/layout/SiteFooter";

export default function ShopLayout() {
    return (
        <div className="app-shell">
            <SiteHeader area="shop" />
            <main className="container page">
                <Outlet />
            </main>
            <SiteFooter />
        </div>
    );
}