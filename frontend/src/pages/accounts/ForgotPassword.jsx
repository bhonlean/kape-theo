import { useState } from "react";
import { Link } from "react-router-dom";
import { apiPost } from "../../api";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [sent, setSent] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await apiPost("/api/accounts/password-reset/", { email });
            setSent(true);
        } catch (err) {
            const first = err.data?.email;
            setError(
                Array.isArray(first) ? first.join(" ") : "Please enter a valid email."
            );
        } finally {
            setSubmitting(false);
        }
    }

    if (sent) {
        return (
            <div style={{ maxWidth: 440 }}>
                <Alert tone="success">
                    If that email has an account, we've sent a reset link. It's valid for
                    1 hour.
                </Alert>
                <Link to="/login">Back to log in</Link>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 440 }}>
            <h1>Forgot your password?</h1>
            <p>Enter your email and we'll send you a link to choose a new one.</p>
            <Card>
                <form onSubmit={handleSubmit} noValidate>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        label="Email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        error={error}
                    />
                    <Button type="submit" disabled={submitting}>
                        {submitting ? "Sending..." : "Send reset link"}
                    </Button>
                </form>
            </Card>
            <p>
                <Link to="/login">Back to log in</Link>
            </p>
        </div>
    );
}