import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../../api";
import Accordion from "../../components/ui/Accordion";
import { FAQS } from "../../data/faqs";
import { formatPeso } from "../../utils/format";
import "./Services.css";

export default function Services() {
    const [packages, setPackages] = useState([]);
    const [settings, setSettings] = useState(null);
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const [packageData, settingsData] = await Promise.all([
                    apiGet("/api/bookings/packages/"),
                    apiGet("/api/bookings/settings/"),
                ]);
                if (cancelled) return;
                setPackages(packageData);
                setSettings(settingsData);
                setStatus("ready");
            } catch {
                if (!cancelled) setStatus("error");
            }
        }

        load();
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <div className="services-page">
            <h1>Services and Packages</h1>
            <p className="services-page__intro">
                Pick the package that fits your event, or tell us your budget and we'll
                work it out.
            </p>

            {status === "loading" && <p>Loading packages…</p>}
            {status === "error" && (
                <p>We couldn't load the packages right now. Please try again in a moment.</p>
            )}

            {status === "ready" && (
                <>
                    <ul className="package-grid">
                        {packages.map((pkg) => (
                            <li
                                key={pkg.id}
                                className={`package-card${pkg.is_custom ? " package-card--custom" : ""}`}
                            >
                                <h2>{pkg.name}</h2>
                                {pkg.cups ? <p className="package-card__cups">{pkg.cups} cups</p> : null}
                                {!pkg.is_custom && (
                                    <p className="package-card__price">{formatPeso(pkg.price)}</p>
                                )}
                                {pkg.description && <p>{pkg.description}</p>}
                            </li>
                        ))}
                    </ul>

                    <div className="services-page__cta">
                        <Link to="/book" className="services-link">
                            Book your event
                        </Link>
                    </div>

                    <section className="services-info">
                        <h2>Good to know</h2>
                        <dl>
                            <dt>Lead time</dt>
                            <dd>
                                Please send your request at least {settings.min_lead_time_days}{" "}
                                days before your event.
                            </dd>
                            <dt>Deposit</dt>
                            <dd>{settings.deposit_text}</dd>
                            <dt>Travel area</dt>
                            <dd>{settings.travel_area_text}</dd>
                        </dl>
                    </section>
                </>
            )}

            <section className="services-faq">
                <h2>Frequently asked questions</h2>
                <Accordion items={FAQS} />
            </section>
        </div>
    );
}