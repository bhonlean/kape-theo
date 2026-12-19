import { BRAND_NAME } from "../../config/brand";
import "./SiteFooter.css";

export default function SiteFooter() {
    return (
        <footer className="site-footer">
            <div className="container">
                <p>
                    &copy; {new Date().getFullYear()} {BRAND_NAME}. A portfolio project.
                </p>
            </div>
        </footer>
    );
}