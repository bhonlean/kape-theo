import { Link } from "react-router-dom";
import { BRAND_NAME } from "../../config/brand";
import "./Home.css";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const HIGHLIGHTS = [
    { title: "Freshly brewed", text: "Coffee made on the spot, right at your event." },
    { title: "Packages for every size", text: "From 50 cups to 200 cups, with room to work out a custom budget." },
    { title: "Easy requests", text: "Send a request online and we'll confirm the details with you." },
];

export default function Home() {
    useDocumentTitle();
    return (
        <div className="home">
            <section className="home-hero">
                <h1>{BRAND_NAME}</h1>
                <p className="home-hero__tagline">
                    Fresh coffee, made for your event.
                </p>
                <div className="home-hero__actions">
                    <Link to="/book" className="home-link home-link--primary">
                        Book your event
                    </Link>
                    <Link to="/menu" className="home-link home-link--secondary">
                        See the menu
                    </Link>
                </div>
            </section>

            <section className="home-highlights">
                {HIGHLIGHTS.map((item) => (
                    <div key={item.title} className="home-highlight">
                        <h2>{item.title}</h2>
                        <p>{item.text}</p>
                    </div>
                ))}
            </section>
        </div>
    );
}