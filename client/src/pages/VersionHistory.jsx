import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GitBranch, Clock } from "lucide-react";
import { getPrompts, getPromptVersions } from "../services/api";

const VersionHistory = () => {
    const navigate = useNavigate();

    const [prompts, setPrompts] = useState([]);
    const [selectedPrompt, setSelectedPrompt] = useState("");
    const [versions, setVersions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        getPrompts()
            .then((response) => {
                const list = response.data || [];
                setPrompts(list);

                if (list.length) {
                    setSelectedPrompt(list[0]._id);
                }
            })
            .catch((err) => setError(err.message));
    }, []);

    useEffect(() => {
        if (!selectedPrompt) return;

        setLoading(true);

        getPromptVersions(selectedPrompt)
            .then((response) => setVersions(response.data || []))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [selectedPrompt]);

    const selected = prompts.find(
        (prompt) => prompt._id === selectedPrompt
    );

    return (
        <div className="page-container">
            <div className="page-heading">
                <div>
                    <h1>Version History</h1>
                    <p>Track changes across your prompt versions.</p>
                </div>
            </div>

            <div className="panel test-filter">
                <label>Select prompt</label>

                <select
                    value={selectedPrompt}
                    onChange={(e) => setSelectedPrompt(e.target.value)}
                >
                    {prompts.map((prompt) => (
                        <option key={prompt._id} value={prompt._id}>
                            {prompt.title}
                        </option>
                    ))}
                </select>
            </div>

            {error && <div className="error-message">{error}</div>}

            {selected && (
                <div className="version-history-heading">
                    <div>
                        <h3>{selected.title}</h3>
                        <span>{selected.identifier}</span>
                    </div>

                    <span className="version-badge">
                        Latest: v{selected.latestVersion}
                    </span>
                </div>
            )}

            <div className="panel version-history-list">
                {loading ? (
                    <div className="empty-state">Loading version history...</div>
                ) : versions.length === 0 ? (
                    <div className="empty-state">No versions available.</div>
                ) : (
                    versions.map((version) => (
                        <div className="history-item" key={version._id}>
                            <div className="history-icon">
                                <GitBranch size={19} />
                            </div>

                            <div className="history-content">
                                <div>
                                    <strong>Version {version.version}</strong>
                                    <span className="change-type">
                                        {version.changeType}
                                    </span>
                                </div>

                                <p>{version.changelog || "No changelog provided."}</p>

                                <small>
                                    <Clock size={12} />
                                    {new Date(version.createdAt).toLocaleString("en-IN")}
                                </small>
                            </div>

                            <button
                                className="secondary-btn"
                                onClick={() => navigate(`/prompts/${selectedPrompt}`)}
                            >
                                View prompt
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default VersionHistory;