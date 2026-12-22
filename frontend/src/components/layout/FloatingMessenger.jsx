import { BRAND_LINKS } from "../../config/brand";
import "./FloatingMessenger.css";

export default function FloatingMessenger() {
    return (
        <a
            className="floating-messenger"
            href={BRAND_LINKS.messenger}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on Messenger"
        >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2z" />
            </svg>
            <span className="floating-messenger__label">Chat with us</span>
        </a>
    );
}