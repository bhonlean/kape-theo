import Alert from "./Alert";
import Button from "./Button";
import "./ErrorState.css";

export default function ErrorState({
    message = "Something went wrong. Please try again.",
    onRetry,
}) {
    return (
        <div className="error-state">
            <Alert tone="error">{message}</Alert>
            {onRetry && (
                <Button type="button" onClick={onRetry}>
                    Try again
                </Button>
            )}
        </div>
    );
}