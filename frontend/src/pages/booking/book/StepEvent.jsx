import Input from "../../../components/ui/Input";

export default function StepEvent({ form, update, msg, minDate, minLeadDays }) {
    return (
        <section>
            <h2>Event details</h2>
            <Input
                id="event_date"
                name="event_date"
                type="date"
                label="Event date"
                min={minDate}
                value={form.event_date}
                onChange={update}
                error={msg("event_date")}
            />
            <p className="book-hint">
                Please send your request at least {minLeadDays} days before the event.
            </p>
            <Input
                id="event_start_time"
                name="event_start_time"
                type="time"
                label="Start time"
                value={form.event_start_time}
                onChange={update}
                error={msg("event_start_time")}
            />
            <Input
                id="event_location"
                name="event_location"
                label="Event location"
                placeholder="Venue and city"
                value={form.event_location}
                onChange={update}
                error={msg("event_location")}
            />
        </section>
    );
}