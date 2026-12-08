export default function AgentPanel() {
    return (
        <main>
            <h2>Agent Dashboard</h2>
            <p>Welcome to SwiftParcel Courier Management.</p>

            <div className="parcel-grid">
                <div className="parcel-card">
                    <h3>📦 Parcel Tracking</h3>
                    <p>Monitor parcel delivery progress.</p>
                </div>

                <div className="parcel-card">
                    <h3>🚚 Courier Operations</h3>
                    <p>Manage parcel status transitions.</p>
                </div>

                <div className="parcel-card">
                    <h3>🏢 Hub Management</h3>
                    <p>Manage courier hub availability.</p>
                </div>
            </div>

            <div className="agent-info">
                <h3>Agent Access</h3>
                <p>You are logged in as an authorized agent.</p>
            </div>
        </main>
    );
}