import { Link, useLocation } from "react-router-dom";
import { formatLongDate, formatTime } from "../../utils/format";
import "./BookingSuccess.css";
import useDocumentTitle from "../../hooks/useDocumentTitle";

export default function BookingSuccess() {
    useDocumentTitle("Request received");
    const { state } = useLocation();

    // Someone opened this page directly, without sending a request
    if (!state?.reference_code) {
        return (
            <div className="success-page">
                <h1>Booking request</h1>
                <p>We couldn't find a recent request on this page.</p>
                <p>
                    <Link to="/book">Send a booking request</Link>
                </p>
            </div>
        );
    }

    return (
        <div className="success-page">
            <h1>Request received</h1>
            <p>
                Thank you! We'll review your request and get back to you to confirm.
            </p>

            <div className="success-code">
                <span className="success-code__label">Your reference code</span>
                <strong className="success-code__value">{state.reference_code}</strong>
            </div>

            <p>
                Save this code. You'll need it with your email ({state.email}) to check
                your request.
            </p>
            <p>
                Event: {formatLongDate(state.event_date)} at{" "}
                {formatTime(state.event_start_time)}
            </p>
            <p>
                <Link
                    to="/booking-status"
                    state={{ reference_code: state.reference_code, email: state.email }}
                >
                    Check your request status
                </Link>
            </p>

            <h2>What happens next</h2>
            <ol>
                <li>We review your request.</li>
                <li>We contact you to confirm the details.</li>
                <li>Your date is reserved once we confirm it.</li>
            </ol>

            <p>
                <Link to="/">Back to home</Link>
            </p>
        </div>
    );
}