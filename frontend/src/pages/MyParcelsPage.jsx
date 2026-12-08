import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import ParcelCard from "../components/ParcelCard";

export default function MyParcelsPage() {
    const [parcels, setParcels] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const { token, logout } = useAuth();
    const navigate = useNavigate();

    function handleError(err) {
        setError(err.message);

        if (err.status === 401) {
            logout();
            navigate("/");
        }
    }

    useEffect(() => {
        api("/parcels/my", "GET", null, token)
            .then(setParcels)
            .catch(handleError)
            .finally(() => setLoading(false));
    }, [token]);

    async function cancel(id) {
        try {
            const updated = await api(
                `/parcels/${id}/cancel`, "PATCH", {}, token
            );

            setParcels(old => old.map(p =>
                p.trackingId === id ? updated : p
            ));
        } catch (err) {
            handleError(err);
        }
    }

    const filtered = parcels.filter(p =>
        filter === "all" || p.status === filter
    );

    return (
        <main>
            <h2>My Parcels</h2>

            <select value={filter}
                onChange={e => setFilter(e.target.value)}>
                <option value="all">All Parcels</option>
                <option value="booked">Booked</option>
                <option value="in-transit">In Transit</option>
                <option value="out-for-delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
            </select>

            {loading && <p>Loading...</p>}
            {error && <p>{error}</p>}

            {!loading && filtered.length === 0 &&
                <p>No parcels found.</p>}

            <div className="parcel-grid">
                {filtered.map(p => (
                    <ParcelCard key={p._id}
                        parcel={p} onCancel={cancel} />
                ))}
            </div>
        </main>
    );
}