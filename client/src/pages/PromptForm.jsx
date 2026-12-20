import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import {
    createPrompt,
    getPromptById,
    updatePrompt
} from "../services/api";

const PromptForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(id);

    const [form, setForm] = useState({
        title: "",
        identifier: "",
        description: "",
        tags: "",
        content: ""
    });

    const [loading, setLoading] = useState(isEditing);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isEditing) return;

        const loadPrompt = async () => {
            try {
                const response = await getPromptById(id);
                const prompt = response.data;

                setForm({
                    title: prompt.title || "",
                    identifier: prompt.identifier || "",
                    description: prompt.description || "",
                    tags: (prompt.tags || []).join(", "),
                    content: ""
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadPrompt();
    }, [id, isEditing]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        const tags = form.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean);

        try {
            if (isEditing) {
                await updatePrompt(id, {
                    title: form.title,
                    description: form.description,
                    tags
                });

                navigate(`/prompts/${id}`);
            } else {
                const response = await createPrompt({
                    title: form.title,
                    identifier: form.identifier,
                    description: form.description,
                    tags,
                    content: form.content
                });

                navigate(`/prompts/${response.data._id}`);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="page-container">Loading prompt...</div>;
    }

    return (
        <div className="page-container">
            <button
                className="back-btn"
                onClick={() =>
                    navigate(isEditing ? `/prompts/${id}` : "/prompts")
                }
            >
                <ArrowLeft size={17} />
                Back
            </button>

            <div className="page-heading form-heading">
                <div>
                    <h1>{isEditing ? "Edit prompt" : "Create new prompt"}</h1>
                    <p>
                        {isEditing
                            ? "Update your prompt information."
                            : "Define your prompt and its initial version."}
                    </p>
                </div>
            </div>

            <form className="form-panel panel" onSubmit={handleSubmit}>
                <div className="form-section">
                    <h3>Basic information</h3>

                    <div className="form-group">
                        <label>Prompt title *</label>
                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="e.g. SQL Query Generator"
                            maxLength={100}
                            required
                        />
                    </div>

                    {!isEditing && (
                        <div className="form-group">
                            <label>Unique identifier *</label>
                            <input
                                name="identifier"
                                value={form.identifier}
                                onChange={handleChange}
                                placeholder="e.g. sql-query-generator"
                                maxLength={100}
                                required
                            />
                            <small>
                                Use lowercase letters, numbers, hyphens or underscores.
                            </small>
                        </div>
                    )}

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="What does this prompt do?"
                            rows={3}
                            maxLength={500}
                        />
                    </div>

                    <div className="form-group">
                        <label>Tags</label>
                        <input
                            name="tags"
                            value={form.tags}
                            onChange={handleChange}
                            placeholder="e.g. SQL, database, assistant"
                        />
                        <small>Separate multiple tags with commas.</small>
                    </div>
                </div>

                {!isEditing && (
                    <div className="form-section">
                        <h3>Initial prompt content</h3>

                        <div className="form-group">
                            <label>Prompt instructions *</label>
                            <textarea
                                name="content"
                                value={form.content}
                                onChange={handleChange}
                                placeholder="Write the instructions that your LLM should follow..."
                                rows={10}
                                maxLength={10000}
                                required
                            />
                            <small>
                                This will be saved as version 1.0.0.
                            </small>
                        </div>
                    </div>
                )}

                {isEditing && (
                    <div className="info-message">
                        Prompt content cannot be changed through metadata editing.
                        Create a new version to update its instructions.
                    </div>
                )}

                {error && <div className="error-message">{error}</div>}

                <div className="form-footer">
                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={() =>
                            navigate(isEditing ? `/prompts/${id}` : "/prompts")
                        }
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="primary-btn"
                        disabled={saving}
                    >
                        <Save size={16} />
                        {saving
                            ? "Saving..."
                            : isEditing
                                ? "Save changes"
                                : "Create prompt"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default PromptForm;