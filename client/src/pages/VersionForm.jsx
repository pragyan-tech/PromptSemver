import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { createPromptVersion } from "../services/api";

const VersionForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        content: "",
        changeType: "PATCH",
        changelog: ""
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            await createPromptVersion(id, form);
            navigate(`/prompts/${id}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="page-container">
            <button className="back-btn" onClick={() => navigate(`/prompts/${id}`)}>
                <ArrowLeft size={17} />
                Back to prompt
            </button>

            <div className="page-heading">
                <div>
                    <h1>Create new version</h1>
                    <p>Update prompt instructions and record the changes.</p>
                </div>
            </div>

            <form className="form-panel panel" onSubmit={handleSubmit}>
                <div className="form-section">
                    <h3>Version information</h3>

                    <div className="form-group">
                        <label>Change type *</label>
                        <select
                            value={form.changeType}
                            onChange={(e) =>
                                setForm({ ...form, changeType: e.target.value })
                            }
                        >
                            <option value="PATCH">PATCH — Backward-compatible fix</option>
                            <option value="MINOR">MINOR — Backward-compatible feature</option>
                            <option value="MAJOR">MAJOR — Breaking change</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Changelog</label>
                        <textarea
                            value={form.changelog}
                            onChange={(e) =>
                                setForm({ ...form, changelog: e.target.value })
                            }
                            placeholder="Describe what changed in this version..."
                            rows={3}
                            maxLength={500}
                        />
                    </div>
                </div>

                <div className="form-section">
                    <h3>Updated prompt content</h3>

                    <div className="form-group">
                        <label>Prompt instructions *</label>
                        <textarea
                            value={form.content}
                            onChange={(e) =>
                                setForm({ ...form, content: e.target.value })
                            }
                            placeholder="Enter the complete updated prompt..."
                            rows={12}
                            maxLength={10000}
                            required
                        />
                    </div>
                </div>

                {error && <div className="error-message">{error}</div>}

                <div className="form-footer">
                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => navigate(`/prompts/${id}`)}
                    >
                        Cancel
                    </button>

                    <button type="submit" className="primary-btn" disabled={saving}>
                        <Save size={16} />
                        {saving ? "Creating..." : "Create version"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default VersionForm;