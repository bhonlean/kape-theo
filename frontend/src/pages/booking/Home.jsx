import { useEffect, useState } from "react";
import { apiGet } from "../../api";

export default function Home() {
    const [status, setStatus] = useState("checking...");

    useEffect(() => {
        apiGet("/api/health/")
            .then((data) => setStatus(data.status))
            .catch(() => setStatus("cannot reach API"));
    }, []);

    return (
        <div>
            <h1>Booking home</h1>
            <p>API status: {status}</p>
        </div>
    );
}