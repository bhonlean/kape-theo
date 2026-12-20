import { useAuth } from "../../context/AuthContext";

export default function Account() {
    const { user } = useAuth();
    return (
        <div>
            <h1>My account</h1>
            <p>Logged in as {user.email}. Profile editing comes soon.</p>
        </div>
    );
}