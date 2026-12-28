import { BRAND_NAME } from "../../config/brand";
import "./About.css";
import useDocumentTitle from "../../hooks/useDocumentTitle";

export default function About() {
    useDocumentTitle("About");
    return (
        <div className="about-page">
            <h1>About {BRAND_NAME}</h1>
            <p>
                {/* PLACEHOLDER TEXT: replace with the owner's real story */}
                {BRAND_NAME} is a coffee cart that brings freshly brewed drinks to
                weddings, birthdays, corporate events and everything in between.
            </p>
            <p>
                We believe good coffee makes any gathering feel warmer. Tell us about
                your event and we'll take care of the rest.
            </p>
        </div>
    );
}