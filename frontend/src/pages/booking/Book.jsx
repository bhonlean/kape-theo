import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost } from "../../api";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { useAuth } from "../../context/auth";
import { formatLongDate, toDateInputValue } from "../../utils/format";
import StepDetails from "./book/StepDetails";
import StepEvent from "./book/StepEvent";
import StepIndicator from "./book/StepIndicator";
import StepPackage from "./book/StepPackage";
import StepReview from "./book/StepReview";
import "./Book.css";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import ErrorState from "../../components/ui/ErrorState";
import LoadingMessage from "../../components/ui/LoadingMessage";

const STEP_LABELS = ["Event", "Package", "Your details", "Review"];

// Which step each server error field belongs to
const FIELD_STEP = {
    event_date: 1,
    event_start_time: 1,
    event_location: 1,
    package: 2,
    cups: 2,
    notes: 2,
    customer_name: 3,
    customer_email: 3,
    customer_phone: 3,
};

const EMPTY_FORM = {
    event_date: "",
    event_start_time: "",
    event_location: "",
    package: "",
    notes: "",
    customer_name: null,
    customer_email: null,
    customer_phone: null,
};

function getMinDate(leadDays) {
    const date = new Date();
    date.setDate(date.getDate() + leadDays);
    return toDateInputValue(date);
}

export default function Book() {
    useDocumentTitle("Book your event");
    const navigate = useNavigate();
    const { user } = useAuth();

    const [data, setData] = useState({ packages: [], settings: null, unavailable: [] });
    const [loadStatus, setLoadStatus] = useState("loading");
    const [loadAttempt, setLoadAttempt] = useState(0);

    const [step, setStep] = useState(1);
    const [formEdits, setFormEdits] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    // Logged-in users see their details prefilled, unless they typed their own
    const form = {
        ...formEdits,
        customer_name: formEdits.customer_name ?? user?.first_name ?? "",
        customer_email: formEdits.customer_email ?? user?.email ?? "",
        customer_phone: formEdits.customer_phone ?? user?.phone ?? "",
    };

    // Load packages, settings and unavailable dates
    useEffect(() => {
        let cancelled = false;

        Promise.all([
            apiGet("/api/bookings/packages/"),
            apiGet("/api/bookings/settings/"),
            apiGet("/api/bookings/unavailable-dates/"),
        ])
            .then(([packages, settings, unavailable]) => {
                if (cancelled) return;
                setData({ packages, settings, unavailable });
                setLoadStatus("ready");
            })
            .catch(() => {
                if (!cancelled) setLoadStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [loadAttempt]);

    function retryLoading() {
        setLoadStatus("loading");
        setLoadAttempt((count) => count + 1);
    }

    function update(event) {
        const { name, value } = event.target;
        setFormEdits((prev) => ({ ...prev, [name]: value }));
    }

    // DRF sends errors as lists, so join them into one string
    function msg(field) {
        const value = errors[field];
        return Array.isArray(value) ? value.join(" ") : value;
    }

    const minDate = data.settings ? getMinDate(data.settings.min_lead_time_days) : "";
    const selectedPackage =
        data.packages.find((pkg) => String(pkg.id) === String(form.package)) ?? null;

    // Friendly checks only. Django makes the final decision on submit.
    function validateStep(stepNumber) {
        const found = {};
        const required = (field, message) => {
            if (!String(form[field]).trim()) found[field] = message;
        };

        if (stepNumber === 1) {
            required("event_date", "Please choose your event date.");
            required("event_start_time", "Please enter the start time.");
            required("event_location", "Please tell us where the event is.");
            if (form.event_date && !found.event_date) {
                if (form.event_date < minDate) {
                    found.event_date = `Please choose a date on or after ${formatLongDate(minDate)}.`;
                } else if (data.unavailable.includes(form.event_date)) {
                    found.event_date =
                        "Sorry, that date is not available. Please choose another date.";
                }
            }
        }

        if (stepNumber === 2) {
            required("package", "Please choose a package.");
            if (selectedPackage?.is_custom && !form.notes.trim()) {
                found.notes = "Please tell us your budget and what you have in mind.";
            }
        }

        if (stepNumber === 3) {
            required("customer_name", "Please enter your name.");
            required("customer_email", "Please enter your email.");
            required("customer_phone", "Please enter your phone number.");
        }

        return found;
    }

    function goNext() {
        const found = validateStep(step);
        setErrors(found);
        if (Object.keys(found).length === 0) setStep(step + 1);
    }

    function goBack() {
        setErrors({});
        setStep(step - 1);
    }

    function goToStep(stepNumber) {
        setErrors({});
        setStep(stepNumber);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (step < 4) {
            goNext();
            return;
        }

        setErrors({});
        setSubmitting(true);
        try {
            const result = await apiPost("/api/bookings/requests/", {
                package: Number(form.package),
                event_date: form.event_date,
                event_start_time: form.event_start_time,
                event_location: form.event_location.trim(),
                customer_name: form.customer_name.trim(),
                customer_email: form.customer_email.trim(),
                customer_phone: form.customer_phone.trim(),
                notes: form.notes.trim(),
            });
            navigate("/book/success", {
                replace: true,
                state: {
                    reference_code: result.reference_code,
                    event_date: result.event_date,
                    event_start_time: result.event_start_time,
                    email: result.customer_email,
                },
            });
        } catch (err) {
            const serverErrors =
                err.data && Object.keys(err.data).length > 0 ? err.data : null;
            if (!serverErrors) {
                setErrors({
                    form:
                        err.status === 0
                            ? "We couldn't reach the server. It may be waking up, so please try again in a moment."
                            : "Something went wrong. Please try again.",
                });
                return;
            }
            setErrors(serverErrors);
            // Jump to the earliest step that has a problem
            const steps = Object.keys(serverErrors)
                .map((field) => FIELD_STEP[field])
                .filter(Boolean);
            setStep(steps.length > 0 ? Math.min(...steps) : 4);
        } finally {
            setSubmitting(false);
        }
    }

    if (loadStatus === "loading") {
        return <LoadingMessage text="Loading the booking form…" />;
    }

    if (loadStatus === "error") {
        return (
            <div className="book-page">
                <ErrorState
                    message="We couldn't load the booking form. The server may be waking up, so please try again."
                    onRetry={retryLoading}
                />
            </div>
        );
    }

    const formError = msg("form") || msg("detail") || msg("non_field_errors");

    return (
        <div className="book-page">
            <h1>Book your event</h1>
            <p className="book-page__intro">
                Send us a request. Nothing is confirmed until we reply, and there's no
                online payment.
            </p>

            <StepIndicator steps={STEP_LABELS} current={step} />

            <Card>
                <form onSubmit={handleSubmit} noValidate>
                    {formError && <Alert tone="error">{formError}</Alert>}

                    {step === 1 && (
                        <StepEvent
                            form={form}
                            update={update}
                            msg={msg}
                            minDate={minDate}
                            minLeadDays={data.settings.min_lead_time_days}
                        />
                    )}
                    {step === 2 && (
                        <StepPackage
                            form={form}
                            update={update}
                            msg={msg}
                            packages={data.packages}
                            selectedPackage={selectedPackage}
                        />
                    )}
                    {step === 3 && <StepDetails form={form} update={update} msg={msg} />}
                    {step === 4 && (
                        <StepReview
                            form={form}
                            selectedPackage={selectedPackage}
                            onEdit={goToStep}
                        />
                    )}

                    <div className="book-actions">
                        {step > 1 && (
                            <Button type="button" onClick={goBack} disabled={submitting}>
                                Back
                            </Button>
                        )}
                        <Button type="submit" disabled={submitting}>
                            {step < 4 ? "Next" : submitting ? "Sending…" : "Send request"}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}