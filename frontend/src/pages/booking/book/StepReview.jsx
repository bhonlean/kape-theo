import { formatLongDate, formatPeso, formatTime } from "../../../utils/format";

export default function StepReview({ form, selectedPackage, onEdit }) {
    return (
        <section>
            <h2>Review your request</h2>

            <div className="review-section">
                <div className="review-section__header">
                    <h3>Event</h3>
                    <button
                        type="button"
                        className="link-button"
                        aria-label="Edit event details"
                        onClick={() => onEdit(1)}
                    >
                        Edit
                    </button>
                </div>
                <dl className="review-list">
                    <dt>Date</dt>
                    <dd>{formatLongDate(form.event_date)}</dd>
                    <dt>Start time</dt>
                    <dd>{formatTime(form.event_start_time)}</dd>
                    <dt>Location</dt>
                    <dd>{form.event_location}</dd>
                </dl>
            </div>

            <div className="review-section">
                <div className="review-section__header">
                    <h3>Package</h3>
                    <button
                        type="button"
                        className="link-button"
                        aria-label="Edit package"
                        onClick={() => onEdit(2)}
                    >
                        Edit
                    </button>
                </div>
                <dl className="review-list">
                    <dt>Package</dt>
                    <dd>
                        {selectedPackage.name}
                        {!selectedPackage.is_custom &&
                            ` (${selectedPackage.cups} cups, ${formatPeso(selectedPackage.price)})`}
                    </dd>
                    <dt>Notes</dt>
                    <dd className="review-list__notes">{form.notes.trim() || "None"}</dd>
                </dl>
            </div>

            <div className="review-section">
                <div className="review-section__header">
                    <h3>Your details</h3>
                    <button
                        type="button"
                        className="link-button"
                        aria-label="Edit your details"
                        onClick={() => onEdit(3)}
                    >
                        Edit
                    </button>
                </div>
                <dl className="review-list">
                    <dt>Name</dt>
                    <dd>{form.customer_name}</dd>
                    <dt>Email</dt>
                    <dd>{form.customer_email}</dd>
                    <dt>Phone</dt>
                    <dd>{form.customer_phone}</dd>
                </dl>
            </div>

            <p className="book-hint">
                This is a request, not a confirmed booking. We'll get back to you to
                confirm.
            </p>
        </section>
    );
}