import { useState } from "react";
import { useLocation } from "react-router-dom";
import { apiPost } from "../../api";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import RequestSummary from "./status/RequestSummary";
import "./BookingStatus.css";
import useDocumentTitle from "../../hooks/useDocumentTitle";

export default function BookingStatus() {
    useDocumentTitle("Check your request");
    const { state } = useLocation();
    const [form, setForm] = useState({
        reference_code: state?.reference_code ?? "",
        email: state?.email ?? "",
    });
    const [errors, setErrors] = useState({});
    const [booking, setBooking] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    function update(event) {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    // DRF sends errors as lists, so join them into one string
    function msg(field) {
        const value = errors[field];
        return Array.isArray(value) ? value.join(" ") : value;
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const found = {};
        if (!form.reference_code.trim()) {
            found.reference_code = "Please enter your reference code.";
        }
        if (!form.email.trim()) {
            found.email = "Please enter the email you used.";
        }
        if (Object.keys(found).length > 0) {
            setErrors(found);
            return;
        }

        setErrors({});
        setSubmitting(true);
        try {
            const result = await apiPost("/api/bookings/requests/lookup/", {
                reference_code: form.reference_code.trim(),
                email: form.email.trim(),
            });
            setBooking(result);
        } catch (err) {
            if (err.status === 404 && err.data?.detail) {
                setErrors({ form: err.data.detail });
            } else if (err.status === 0) {
                setErrors({
                    form: "We couldn't reach the server. It may be waking up, so please try again in a moment.",
                });
            } else if (err.status === 400 && err.data) {
                setErrors(err.data);
            } else {
                setErrors({ form: "Something went wrong. Please try again." });
            }
        } finally {
            setSubmitting(false);
        }
    }

    if (booking) {
        return (
            <div className="status-page">
                <h1>Your request</h1>
                <Card>
                    <RequestSummary booking={booking} />
                </Card>
                <div className="status-page__actions">
                    <Button type="button" onClick={() => setBooking(null)}>
                        Check another request
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="status-page">
            <h1>Check your request</h1>
            <p className="status-page__intro">
                Enter the reference code we gave you and the email you used when you
                sent your request.
            </p>
            <Card>
                <form onSubmit={handleSubmit} noValidate>
                    {msg("form") && <Alert tone="error">{msg("form")}</Alert>}
                    <Input
                        id="reference_code"
                        name="reference_code"
                        label="Reference code"
                        placeholder="KT-2026-0001"
                        autoComplete="off"
                        value={form.reference_code}
                        onChange={update}
                        error={msg("reference_code")}
                    />
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        label="Email"
                        autoComplete="email"
                        value={form.email}
                        onChange={update}
                        error={msg("email")}
                    />
                    <Button type="submit" disabled={submitting}>
                        {submitting ? "Checking…" : "Check status"}
                    </Button>
                </form>
            </Card>
        </div>
    );
}