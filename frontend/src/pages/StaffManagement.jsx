
import { useCallback, useEffect, useMemo, useState } from "react";
import { Users, Search, RefreshCw, Mail, UserRound } from "lucide-react";
import { getMaintenanceStaff } from "../services/complaintService";

export default function StaffManagement() {
    const [staff, setStaff] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadStaff = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getMaintenanceStaff();
            setStaff(Array.isArray(data.staff) ? data.staff : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load maintenance staff. Check your admin login and backend."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadStaff();
    }, [loadStaff]);

    const filteredStaff = useMemo(() => {
        const query = search.trim().toLowerCase();

        return staff.filter((person) =>
            `${person.name || ""} ${person.email || ""}`
                .toLowerCase()
                .includes(query)
        );
    }, [staff, search]);

    return (
        <section className="management-page">
            <div className="management-heading">
                <div>
                    <span className="welcome-tag">CAMPUSDESK WORKSPACE</span>
                    <h1>Staff Management</h1>
                    <p>View your registered campus maintenance team.</p>
                </div>

                <button
                    className="management-refresh"
                    onClick={loadStaff}
                    disabled={loading}
                >
                    <RefreshCw size={16} className={loading ? "spin" : ""} />
                    Refresh
                </button>
            </div>

            <div className="management-summary">
                <div className="management-summary-icon">
                    <Users size={23} />
                </div>
                <div>
                    <span>Registered maintenance staff</span>
                    <strong>{loading ? "—" : staff.length}</strong>
                </div>
            </div>

            <div className="management-toolbar">
                <div className="management-search">
                    <Search size={18} />
                    <input
                        type="search"
                        placeholder="Search staff by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {error && (
                <div className="management-message error" role="alert">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="management-empty">Loading staff...</div>
            ) : error ? null : filteredStaff.length === 0 ? (
                <div className="management-empty">
                    <Users size={32} />
                    <strong>
                        {staff.length === 0
                            ? "No maintenance staff registered"
                            : "No matching staff found"}
                    </strong>
                    <span>
                        {staff.length === 0
                            ? "Maintenance staff accounts will appear here."
                            : "Try another name or email address."}
                    </span>
                </div>
            ) : (
                <div className="staff-grid">
                    {filteredStaff.map((person) => (
                        <article className="staff-card" key={person.id}>
                            <div className="staff-card-top">
                                <div className="staff-avatar">
                                    {person.name?.slice(0, 2).toUpperCase() || "MS"}
                                </div>
                                <span className="staff-role">Maintenance Staff</span>
                            </div>

                            <h3>{person.name || "Unnamed staff member"}</h3>

                            <div className="staff-email">
                                <Mail size={15} />
                                <span>{person.email || "Email unavailable"}</span>
                            </div>

                            <div className="staff-card-footer">
                                <span>
                                    <UserRound size={14} />
                                    Staff ID: {person.id}
                                </span>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
