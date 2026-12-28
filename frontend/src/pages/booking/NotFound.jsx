import { Link } from "react-router-dom";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import "./NotFound.css";

export default function NotFound() {
    useDocumentTitle("Page not found");

    return (
        <div className="not-found">
            <p className="not-found__code">404</p>
            <h1>We can't find that page</h1>
            <p>The page may have moved, or the address may have a typo.</p>
            <div className="not-found__links">
                <Link to="/" className="not-found__link not-found__link--primary">
                    Back to home
                </Link>
                <Link to="/menu" className="not-found__link">
                    See the menu
                </Link>
                <Link to="/book" className="not-found__link">
                    Book your event
                </Link>
            </div>
        </div>
    );
}