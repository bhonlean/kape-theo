import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../../api";
import Card from "../../components/ui/Card";
import RequestSummary from "./status/RequestSummary";
import "./MyBookings.css";
import ErrorState from "../../components/ui/ErrorState";
import LoadingMessage from "../../components/ui/LoadingMessage";
import useDocumentTitle from "../../hooks/useDocumentTitle";

export default function MyBookings() {
    useDocumentTitle("My booking requests");
    const [bookings, setBookings] = useState([]);
    const [status, setStatus] = useState("loading");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;

        apiGet("/api/bookings/requests/mine/")
            .then((data) => {
                if (cancelled) return;
                setBookings(data);
                setStatus("ready");
            })
            .catch(() => {
                if (!cancelled) setStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [attempt]);

    function retry() {
        setStatus("loading");
        setAttempt((count) => count + 1);
    }

    return (
        <div className="my-bookings">
            <h1>My booking requests</h1>

            {status === "loading" && <LoadingMessage text="Loading your requests…" />}

            {status === "error" && (
                <ErrorState
                    message="We couldn't load your requests. The server may be waking up, so please try again."
                    onRetry={retry}
                />
            )}

            {status === "ready" && bookings.length === 0 && (
                <p>
                    You haven't sent any booking requests yet.{" "}
                    <Link to="/book">Send a request</Link>
                </p>
            )}

            {status === "ready" && bookings.length > 0 && (
                <>
                    <ul className="my-bookings__list">
                        {bookings.map((booking) => (
                            <li key={booking.reference_code}>
                                <Card>
                                    <RequestSummary booking={booking} />
                                </Card>
                            </li>
                        ))}
                    </ul>
                    <p>
                        <Link to="/book">Send a new request</Link>
                    </p>
                </>
            )}
        </div>
    );
}