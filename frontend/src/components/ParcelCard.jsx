export default function ParcelCard({ parcel, onCancel }) {
    return (
        <div className="parcel-card">
            <h3>{parcel.trackingId}</h3>

            <p>Destination: {parcel.destinationCity}</p>
            <p>Weight: {parcel.weightKg} kg</p>
            <p>Service: {parcel.serviceType}</p>
            <p>Charge: ₹{parcel.charge}</p>

            <span className={"status " + parcel.status}>
                {parcel.status}
            </span>

            {parcel.serviceType === "express" && (
                <span className="express"> Express</span>
            )}

            {parcel.status === "booked" && (
                <button onClick={() => onCancel(parcel.trackingId)}>
                    Cancel Parcel
                </button>
            )}
        </div>
    );
}