import { useEffect, useState } from "react";
import { apiGet } from "../api";

export default function useApiData(path) {
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState({});
    const key = `${path}|${attempt}`;

    useEffect(() => {
        let cancelled = false;
        apiGet(path).then(
            (data) => !cancelled && setResult({ key, data }),
            (error) => !cancelled && setResult({ key, error })
        );
        return () => {
            cancelled = true;
        };
    }, [path, key]);

    // An old result never shows for a new path or a retry
    const loading = result.key !== key;

    return {
        loading,
        data: loading ? undefined : result.data,
        error: loading ? undefined : result.error,
        retry: () => setAttempt((count) => count + 1),
    };
}