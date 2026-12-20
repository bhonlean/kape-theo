import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiPost } from "../../api";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";

function firstMessage(value) {
    return Array.isArray(value) ? value.join(" ") : value;
}

export default function ResetPassword() {
    const { uid, token } = useParams();
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        if (password !== confirm) {
            setErrors({ confirm: "Passwords do not match." });
            return;
        }
        setErrors({});
        setSubmitting(true);
        try {
            await apiPost("/api/accounts/password-reset/confirm/", {
                uid,
                token,
                password,
            });
            setDone(true);
        } catch (err) {
            setErrors(
                err.data && Object.keys(err.data).length > 0
                    ? err.data
                    : { detail: "Something went wrong. Please try again." }
            );
        } finally {
            setSubmitting(false);
        }
    }

    if (done) {
        return (
            <div style={{ maxWidth: 440 }}>
                <Alert tone="success">Your password has been changed.</Alert>
                <Link to="/login">Log in with your new password</Link>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 440 }}>
            <h1>Choose a new password</h1>
            <Card>
                <form onSubmit={handleSubmit} noValidate>
                    {errors.detail && (
                        <Alert tone="error">
                            {firstMessage(errors.detail)}{" "}
                            <Link to="/forgot-password">Request a new link</Link>
                        </Alert>
                    )}
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        label="New password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        error={firstMessage(errors.password)}
                    />
                    <Input
                        id="confirm"
                        name="confirm"
                        type="password"
                        label="Confirm new password"
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        error={errors.confirm}
                    />
                    <Button type="submit" disabled={submitting}>
                        {submitting ? "Saving..." : "Change password"}
                    </Button>
                </form>
            </Card>
        </div>
    );
}