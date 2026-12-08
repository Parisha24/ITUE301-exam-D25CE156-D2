import { useState, useEffect } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function BookParcelPage() {
    const [hubs, setHubs] = useState([]);
    const [originHubId, setOriginHubId] = useState("");
    const [destinationCity, setDestinationCity] = useState("");
    const [weightKg, setWeightKg] = useState(1);
    const [serviceType, setServiceType] = useState("standard");
    const [message, setMessage] = useState("");

    const { token } = useAuth();

    useEffect(() => {
        api("/hubs")
            .then(setHubs)
            .catch(err => setMessage(err.message));
    }, []);

    const charge = Math.round(
        (50 + 20 * Number(weightKg)) *
        (serviceType === "express" ? 1.5 : 1)
    );

    async function book(e) {
        e.preventDefault();

        try {
            const parcel = await api("/parcels", "POST", {
                originHubId,
                destinationCity,
                weightKg: Number(weightKg),
                serviceType
            }, token);

            setMessage("Booked! Tracking ID: " + parcel.trackingId);
        } catch (err) {
            setMessage(err.message);
        }
    }

    return (
        <form onSubmit={book}>
            <h2>Book a Parcel</h2>

            <label>Origin Hub</label>
            <select value={originHubId}
                onChange={e => setOriginHubId(e.target.value)} required>

                <option value="">Select Hub</option>

                {hubs.map(hub => (
                    <option key={hub._id} value={hub._id}
                        disabled={!hub.isOperational}>
                        {hub.name}
                        {!hub.isOperational && " (Unavailable)"}
                    </option>
                ))}
            </select>

            <label>Destination City</label>
            <input value={destinationCity}
                onChange={e => setDestinationCity(e.target.value)}
                required />

            <label>Weight (kg)</label>
            <input type="number" min="0.1" max="30" step="0.1"
                value={weightKg}
                onChange={e => setWeightKg(e.target.value)} required />

            <label>Service Type</label>
            <select value={serviceType}
                onChange={e => setServiceType(e.target.value)}>
                <option value="standard">Standard</option>
                <option value="express">Express</option>
            </select>

            <h3>Estimated Charge: ₹{charge}</h3>

            <button>Book Parcel</button>

            <p>{message}</p>
        </form>
    );
}