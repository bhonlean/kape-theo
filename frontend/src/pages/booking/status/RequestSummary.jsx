import { BOOKING_STATUS } from "../../../data/bookingStatus";
import { formatLongDate, formatTime } from "../../../utils/format";
import StatusBadge from "./StatusBadge";
import "./RequestSummary.css";

export default function RequestSummary({ booking }) {
    const info = BOOKING_STATUS[booking.status];

    return (
        <div className="request-summary">
            <div className="request-summary__header">
                <h2 className="request-summary__code">{booking.reference_code}</h2>
                <StatusBadge status={booking.status} label={booking.status_label} />
            </div>

            {info && <p className="request-summary__message">{info.message}</p>}

            <dl className="request-summary__list">
                <dt>Event date</dt>
                <dd>{formatLongDate(booking.event_date)}</dd>
                <dt>Start time</dt>
                <dd>{formatTime(booking.event_start_time)}</dd>
                <dt>Location</dt>
                <dd>{booking.event_location}</dd>
                <dt>Package</dt>
                <dd>
                    {booking.package_name ?? "Not specified"}
                    {booking.cups ? ` (${booking.cups} cups)` : ""}
                </dd>
            </dl>
        </div>
    );
}