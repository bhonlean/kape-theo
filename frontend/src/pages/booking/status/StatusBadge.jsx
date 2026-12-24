import Badge from "../../../components/ui/Badge";
import { BOOKING_STATUS } from "../../../data/bookingStatus";

export default function StatusBadge({ status, label }) {
    const tone = BOOKING_STATUS[status]?.tone ?? "neutral";
    return <Badge tone={tone}>{label}</Badge>;
}