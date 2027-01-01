import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { BRAND_NAME } from "../../config/brand";
import { AREAS, NAV } from "./navigation";
import { useAuth } from "../../context/auth";
import "../ui/Button.css";
import "./SiteHeader.css";
import CartLink from "./CartLink";

export default function SiteHeader({ area, cta }) {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    const home = AREAS.find((a) => a.key === area).to;
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        close();
        navigate("/");
    }

    return (
        <header className="site-header">
            <div className="area-bar">
                <div className="container">
                    {AREAS.map((a) => (
                        <Link
                            key={a.key}
                            to={a.to}
                            className={a.key === area ? "area-link active" : "area-link"}
                        >
                            {a.label}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="container main-bar">
                <Link to={home} className="brand" onClick={close}>
                    {BRAND_NAME}
                </Link>

                <button
                    className="menu-toggle"
                    aria-expanded={open}
                    aria-controls="main-nav"
                    onClick={() => setOpen(!open)}
                >
                    {open ? "Close" : "Menu"}
                </button>

                <nav id="main-nav" className={open ? "main-nav open" : "main-nav"}>
                    {NAV[area].map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            onClick={close}
                        >
                            {item.label}
                        </NavLink>
                    ))}
                    {cta && (
                        <Link to={cta.to} className="btn btn-accent" onClick={close}>
                            {cta.label}
                        </Link>
                    )}
                    {area === "shop" && <CartLink onClick={close} />}
                    {user ? (
                        <>
                            <NavLink to="/account" onClick={close}>
                                Hi, {user.first_name}
                            </NavLink>
                            <button className="link-button" onClick={handleLogout}>
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" onClick={close}>
                                Log in
                            </NavLink>
                            <NavLink to="/register" onClick={close}>
                                Register
                            </NavLink>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}