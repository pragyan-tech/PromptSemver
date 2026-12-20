import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Search,
    FileText,
    MoreHorizontal,
    Eye,
    Pencil,
    Trash2
} from "lucide-react";
import { getPrompts, deletePrompt } from "../services/api";

const Prompts = () => {
    const navigate = useNavigate();

    const [prompts, setPrompts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadPrompts = async () => {
        try {
            const response = await getPrompts();
            setPrompts(response.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPrompts();
    }, []);

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this prompt? Its versions and test cases will also be deleted."
        );

        if (!confirmed) return;

        try {
            await deletePrompt(id);
            setPrompts((current) =>
                current.filter((prompt) => prompt._id !== id)
            );
        } catch (err) {
            setError(err.message);
        }
    };

    const filteredPrompts = prompts.filter((prompt) =>
        `${prompt.title} ${prompt.identifier}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="page-container">
            <div className="page-heading">
                <div>
                    <h1>My Prompts</h1>
                    <p>Manage and maintain your versioned prompts.</p>
                </div>

                <button
                    className="primary-btn"
                    onClick={() => navigate("/prompts/new")}
                >
                    <Plus size={17} />
                    Create prompt
                </button>
            </div>

            <div className="prompt-toolbar">
                <div className="search-box">
                    <Search size={17} />
                    <input
                        type="text"
                        placeholder="Search by prompt name or identifier..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <span className="result-count">
                    {filteredPrompts.length} prompts
                </span>
            </div>

            {error && <div className="error-message">{error}</div>}

            {loading ? (
                <div className="panel empty-state">Loading prompts...</div>
            ) : filteredPrompts.length === 0 ? (
                <div className="panel empty-state">
                    <FileText size={32} />
                    <p>
                        {search
                            ? "No matching prompts found."
                            : "You haven't created any prompts yet."}
                    </p>

                    {!search && (
                        <button
                            className="primary-btn"
                            onClick={() => navigate("/prompts/new")}
                        >
                            <Plus size={16} />
                            Create your first prompt
                        </button>
                    )}
                </div>
            ) : (
                <div className="prompts-list panel">
                    <div className="prompts-list-header">
                        <span>Prompt</span>
                        <span>Identifier</span>
                        <span>Current version</span>
                        <span>Last updated</span>
                        <span>Actions</span>
                    </div>

                    {filteredPrompts.map((prompt) => (
                        <div className="prompt-list-row" key={prompt._id}>
                            <div className="prompt-list-title">
                                <div className="prompt-avatar avatar-0">
                                    {prompt.title.slice(0, 2).toUpperCase()}
                                </div>

                                <div>
                                    <strong>{prompt.title}</strong>
                                    <small>{prompt.description || "No description"}</small>
                                </div>
                            </div>

                            <span className="identifier">
                                {prompt.identifier}
                            </span>

                            <span className="version-badge">
                                v{prompt.latestVersion}
                            </span>

                            <span className="updated-date">
                                {new Date(prompt.updatedAt).toLocaleDateString(
                                    "en-IN"
                                )}
                            </span>

                            <div className="row-actions">
                                <button
                                    title="View prompt"
                                    onClick={() =>
                                        navigate(`/prompts/${prompt._id}`)
                                    }
                                >
                                    <Eye size={16} />
                                </button>

                                <button
                                    title="Edit prompt"
                                    onClick={() =>
                                        navigate(`/prompts/${prompt._id}/edit`)
                                    }
                                >
                                    <Pencil size={16} />
                                </button>

                                <button
                                    title="Delete prompt"
                                    className="delete-action"
                                    onClick={() => handleDelete(prompt._id)}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Prompts;