import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Topbar = () => {
    const navigate = useNavigate();

    return (
        <header className="topbar">
            <div className="topbar-actions">
                <button className="notification-btn" aria-label="Notifications">
                    <Bell size={19} />
                </button>

                <button
                    className="new-prompt-btn"
                    onClick={() => navigate("/prompts/new")}
                >
                    New prompt
                </button>

                <div className="profile">
                    <div className="profile-avatar">P</div>
                    <span>Pragyan</span>
                </div>
            </div>
        </header>
    );
};

export default Topbar;