import { useEffect, useState } from "react";
import { Plus, FlaskConical, Pencil, Trash2, X } from "lucide-react";
import {
    getPrompts,
    getTestCases,
    createTestCase,
    updateTestCase,
    deleteTestCase
} from "../services/api";

const TestCases = () => {
    const [prompts, setPrompts] = useState([]);
    const [selectedPrompt, setSelectedPrompt] = useState("");
    const [testCases, setTestCases] = useState([]);
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        name: "",
        input: "",
        expectedBehavior: "",
        isActive: true
    });

    useEffect(() => {
        const loadPrompts = async () => {
            try {
                const response = await getPrompts();
                const list = response.data || [];

                setPrompts(list);

                if (list.length) {
                    setSelectedPrompt(list[0]._id);
                }
            } catch (err) {
                setError(err.message);
            }
        };

        loadPrompts();
    }, []);

    const loadTestCases = async () => {
        if (!selectedPrompt) return;

        setLoading(true);

        try {
            const response = await getTestCases(selectedPrompt);
            setTestCases(response.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTestCases();
    }, [selectedPrompt]);

    const resetForm = () => {
        setForm({
            name: "",
            input: "",
            expectedBehavior: "",
            isActive: true
        });
        setEditingId(null);
        setFormOpen(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            if (editingId) {
                await updateTestCase(selectedPrompt, editingId, form);
            } else {
                await createTestCase(selectedPrompt, form);
            }

            resetForm();
            await loadTestCases();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEdit = (testCase) => {
        setForm({
            name: testCase.name,
            input: testCase.input,
            expectedBehavior: testCase.expectedBehavior,
            isActive: testCase.isActive
        });

        setEditingId(testCase._id);
        setFormOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this test case?")) return;

        try {
            await deleteTestCase(selectedPrompt, id);
            await loadTestCases();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="page-container">
            <div className="page-heading">
                <div>
                    <h1>Test Cases</h1>
                    <p>Manage expected behaviours for your prompts.</p>
                </div>

                <button
                    className="primary-btn"
                    onClick={() => {
                        resetForm();
                        setFormOpen(true);
                    }}
                    disabled={!selectedPrompt}
                >
                    <Plus size={17} />
                    Add test case
                </button>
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

            {formOpen && (
                <form className="panel form-panel test-form" onSubmit={handleSubmit}>
                    <div className="panel-header">
                        <h3>{editingId ? "Edit test case" : "New test case"}</h3>
                        <button type="button" onClick={resetForm}>
                            <X size={18} />
                        </button>
                    </div>

                    <div className="form-group">
                        <label>Test case name *</label>
                        <input
                            value={form.name}
                            onChange={(e) =>
                                setForm({ ...form, name: e.target.value })
                            }
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Input *</label>
                        <textarea
                            value={form.input}
                            onChange={(e) =>
                                setForm({ ...form, input: e.target.value })
                            }
                            rows={3}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Expected behaviour *</label>
                        <textarea
                            value={form.expectedBehavior}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    expectedBehavior: e.target.value
                                })
                            }
                            rows={3}
                            required
                        />
                    </div>

                    {editingId && (
                        <label className="active-toggle">
                            <input
                                type="checkbox"
                                checked={form.isActive}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        isActive: e.target.checked
                                    })
                                }
                            />
                            Active test case
                        </label>
                    )}

                    <div className="form-footer">
                        <button
                            type="button"
                            className="secondary-btn"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>

                        <button className="primary-btn" type="submit">
                            {editingId ? "Save changes" : "Create test case"}
                        </button>
                    </div>
                </form>
            )}

            <div className="test-case-list">
                {loading ? (
                    <div className="panel empty-state">Loading test cases...</div>
                ) : testCases.length === 0 ? (
                    <div className="panel empty-state">
                        <FlaskConical size={32} />
                        <p>No test cases found for this prompt.</p>
                    </div>
                ) : (
                    testCases.map((testCase) => (
                        <div className="panel test-case-card" key={testCase._id}>
                            <div className="test-case-heading">
                                <div>
                                    <h3>{testCase.name}</h3>
                                    <span className={testCase.isActive ? "status-active" : "status-inactive"}>
                                        {testCase.isActive ? "Active" : "Inactive"}
                                    </span>
                                </div>

                                <div className="row-actions">
                                    <button onClick={() => handleEdit(testCase)}>
                                        <Pencil size={16} />
                                    </button>

                                    <button
                                        className="delete-action"
                                        onClick={() => handleDelete(testCase._id)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="test-case-section">
                                <span>Input</span>
                                <p>{testCase.input}</p>
                            </div>

                            <div className="test-case-section">
                                <span>Expected behaviour</span>
                                <p>{testCase.expectedBehavior}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TestCases;