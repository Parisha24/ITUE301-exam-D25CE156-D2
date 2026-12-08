import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
    const { token, role, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <nav>
            <h2>SwiftParcel</h2>

            {!token && <Link to="/">Login</Link>}

            {token && role === "customer" && (
                <>
                    <Link to="/book">Book Parcel</Link>
                    <Link to="/my-parcels">My Parcels</Link>
                </>
            )}

            {token && role === "agent" && (
                <Link to="/agent">Agent Panel</Link>
            )}

            {token && (
                <button onClick={() => {
                    logout();
                    navigate("/");
                }}>
                    Logout
                </button>
            )}
        </nav>
    );
}