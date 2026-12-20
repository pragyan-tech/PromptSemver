import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Pencil,
    Plus,
    GitBranch,
    Clock
} from "lucide-react";
import {
    getPromptById,
    getPromptVersions
} from "../services/api";

const PromptDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [prompt, setPrompt] = useState(null);
    const [versions, setVersions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDetails = async () => {
            try {
                const [promptResponse, versionResponse] = await Promise.all([
                    getPromptById(id),
                    getPromptVersions(id)
                ]);

                setPrompt(promptResponse.data);
                setVersions(versionResponse.data || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadDetails();
    }, [id]);

    if (loading) {
        return <div className="page-container">Loading prompt...</div>;
    }

    if (error || !prompt) {
        return (
            <div className="page-container">
                <div className="error-message">
                    {error || "Prompt not found"}
                </div>
                <button className="secondary-btn" onClick={() => navigate("/prompts")}>
                    Back to prompts
                </button>
            </div>
        );
    }

    const latestVersion = versions.find(
        (version) => version.version === prompt.latestVersion
    );

    return (
        <div className="page-container">
            <button
                className="back-btn"
                onClick={() => navigate("/prompts")}
            >
                <ArrowLeft size={17} />
                Back to prompts
            </button>

            <div className="page-heading">
                <div>
                    <div className="detail-title">
                        <h1>{prompt.title}</h1>
                        <span className="version-badge">
                            v{prompt.latestVersion}
                        </span>
                    </div>
                    <p>{prompt.description || "No description provided."}</p>
                </div>

                <div className="detail-actions">
                    <button
                        className="secondary-btn"
                        onClick={() => navigate(`/prompts/${id}/edit`)}
                    >
                        <Pencil size={16} />
                        Edit
                    </button>

                    <button
                        className="primary-btn"
                        onClick={() => navigate(`/prompts/${id}/versions/new`)}
                    >
                        <Plus size={16} />
                        New version
                    </button>
                </div>
            </div>

            <div className="detail-grid">
                <section className="panel detail-content">
                    <div className="panel-header">
                        <h3>Latest prompt content</h3>
                        <span className="version-badge">
                            v{prompt.latestVersion}
                        </span>
                    </div>

                    {latestVersion ? (
                        <pre className="prompt-code">
                            {latestVersion.content}
                        </pre>
                    ) : (
                        <div className="empty-state">
                            No version content found.
                        </div>
                    )}

                    <div className="prompt-metadata">
                        <div>
                            <span>Identifier</span>
                            <strong>{prompt.identifier}</strong>
                        </div>

                        <div>
                            <span>Created</span>
                            <strong>
                                {new Date(prompt.createdAt).toLocaleDateString("en-IN")}
                            </strong>
                        </div>
                    </div>

                    {prompt.tags?.length > 0 && (
                        <div className="tag-list">
                            {prompt.tags.map((tag) => (
                                <span key={tag}>{tag}</span>
                            ))}
                        </div>
                    )}
                </section>

                <section className="panel version-panel">
                    <div className="panel-header">
                        <h3>
                            <GitBranch size={16} />
                            Version history
                        </h3>
                    </div>

                    {versions.length === 0 ? (
                        <div className="empty-state">
                            No versions available.
                        </div>
                    ) : (
                        <div className="version-list">
                            {versions.map((version) => (
                                <div
                                    className="version-item"
                                    key={version._id}
                                >
                                    <div className="version-dot" />

                                    <div className="version-info">
                                        <strong>
                                            v{version.version}
                                            {version.version === prompt.latestVersion && (
                                                <span className="latest-label">Latest</span>
                                            )}
                                        </strong>

                                        <span className="change-type">
                                            {version.changeType}
                                        </span>

                                        <p>
                                            {version.changelog || "No changelog provided"}
                                        </p>

                                        <small>
                                            <Clock size={12} />
                                            {new Date(version.createdAt).toLocaleDateString("en-IN")}
                                        </small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default PromptDetails;