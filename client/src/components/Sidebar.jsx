import { NavLink } from "react-router-dom";
import {
    Code2,
    LayoutDashboard,
    FileText,
    CircleCheck,
    FlaskConical,
    History,
    Settings,
    Info
} from "lucide-react";

const Sidebar = () => {
    const menuItems = [
        { name: "Dashboard", path: "/", icon: LayoutDashboard },
        { name: "My Prompts", path: "/prompts", icon: FileText },
        { name: "Evaluations", path: "/evaluations", icon: CircleCheck },
        { name: "Test Cases", path: "/test-cases", icon: FlaskConical },
        { name: "Version History", path: "/versions", icon: History }
    ];

    return (
        <aside className="sidebar">
            <div className="brand">
                <Code2 size={22} />
                <span>PromptSemver</span>
            </div>

            <nav className="sidebar-nav">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === "/"}
                            className={({ isActive }) =>
                                `nav-item ${isActive ? "active" : ""}`
                            }
                        >
                            <Icon size={17} />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="sidebar-bottom">
                <NavLink to="/settings" className="nav-item">
                    <Settings size={17} />
                    <span>Settings</span>
                </NavLink>

                <NavLink to="/about" className="nav-item">
                    <Info size={17} />
                    <span>About</span>
                </NavLink>
            </div>
        </aside>
    );
};

export default Sidebar;