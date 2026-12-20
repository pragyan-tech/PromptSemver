import { useEffect, useState } from "react";
import {
    Play,
    CheckCircle2,
    XCircle,
    LoaderCircle
} from "lucide-react";
import {
    getPrompts,
    getPromptVersions,
    evaluatePrompt,
    getEvaluationHistory
} from "../services/api";

const Evaluations = () => {
    const [prompts, setPrompts] = useState([]);
    const [versions, setVersions] = useState([]);
    const [selectedPrompt, setSelectedPrompt] = useState("");
    const [selectedVersion, setSelectedVersion] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState("");
    const [history, setHistory] = useState([]);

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

    useEffect(() => {
        if (!selectedPrompt) return;

        const loadVersions = async () => {
            setFetching(true);
            setResult(null);
            setSelectedVersion("");

            try {
                const response = await getPromptVersions(selectedPrompt);
                const list = response.data || [];

                setVersions(list);

                if (list.length) {
                    setSelectedVersion(list[0].version);
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setFetching(false);
            }
        };

        loadVersions();
    }, [selectedPrompt]);

    useEffect(() => {
    if (!selectedPrompt) return;

    const loadHistory = async () => {
        try {
            const response = await getEvaluationHistory(selectedPrompt);
            setHistory(response.evaluations || []);
            } catch (err) {
                setError(err.message);
            }
        };

        loadHistory();
    }, [selectedPrompt]);

    const handleEvaluate = async () => {
        setLoading(true);
        setError("");
        setResult(null);

        try {
            const response = await evaluatePrompt(
                selectedPrompt,
                selectedVersion
            );

            setResult(response.evaluation);
            setHistory(current => [
                response.evaluation,
                ...current
            ]);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const percentage = result?.totalTests
        ? Math.round((result.passedTests / result.totalTests) * 100)
        : 0;

    return (
        <div className="page-container">
            <div className="page-heading">
                <div>
                    <h1>Prompt Evaluations</h1>
                    <p>Test prompt versions against your golden test cases.</p>
                </div>
            </div>

            <div className="panel evaluation-form">
                <h3>Configure evaluation</h3>

                <div className="evaluation-fields">
                    <div className="form-group">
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

                    <div className="form-group">
                        <label>Select version</label>
                        <select
                            value={selectedVersion}
                            onChange={(e) => setSelectedVersion(e.target.value)}
                            disabled={fetching || versions.length === 0}
                        >
                            {versions.map((version) => (
                                <option key={version._id} value={version.version}>
                                    v{version.version}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <button
                    className="primary-btn"
                    onClick={handleEvaluate}
                    disabled={loading || fetching || !selectedPrompt || !selectedVersion}
                >
                    {loading ? (
                        <LoaderCircle size={16} />
                    ) : (
                        <Play size={16} />
                    )}

                    {loading ? "Evaluating..." : "Run evaluation"}
                </button>

                <p className="evaluation-note">
                    Each test case sends a request to the configured LLM provider.
                </p>
            </div>

            {error && <div className="error-message">{error}</div>}

            {history.length > 0 && (
    <div className="panel evaluation-history">
        <div className="panel-header">
            <h3>Evaluation History</h3>
            <span>{history.length} evaluations</span>
        </div>

        {history.map((item) => {
            const score = item.totalTests
                ? Math.round((item.passedTests / item.totalTests) * 100)
                : 0;

            return (
                <div
                    className="history-item"
                    key={item._id}
                    onClick={() => setResult(item)}
                >
                    <div>
                        <strong>Version {item.version}</strong>
                        <p>
                            {new Date(item.createdAt).toLocaleString()}
                        </p>
                    </div>

                    <div className="history-score">
                        <strong>{score}%</strong>
                        <span>
                            {item.passedTests}/{item.totalTests} passed
                        </span>
                    </div>
                </div>
            );
        })}
    </div>
)}

            {result && (
                <div className="evaluation-results">
                    <div className="evaluation-summary panel">
                        <div>
                            <span>Evaluation result</span>
                            <h2>{percentage}%</h2>
                            <p>
                                {result.passedTests} of {result.totalTests} tests passed
                            </p>
                        </div>

                    <div className="evaluation-counts">
                        <div>
                            <CheckCircle2 />
                            <strong>{result.passedTests}</strong>
                            <span>Passed</span>
                        </div>

                        <div>
                            <XCircle />
                            <strong>{result.failedTests}</strong>
                            <span>Failed</span>
                        </div>

                        <div>
                            <XCircle />
                            <strong>{result.errorTests || 0}</strong>
                            <span>Errors</span>
                        </div>
                    </div>
                </div>

                    <div className="panel result-list">
                        <div className="panel-header">
                            <h3>Individual test results</h3>
                            <span className="version-badge">
                                v{result.version}
                            </span>
                        </div>

                        {result.results?.map((item, index) => (
                            <div className="result-item" key={item.testCase || index}>
                                <div className="result-item-heading">
                                    <strong>Test {index + 1}</strong>

                                    <span className={
                                        item.status === "PASSED"
                                        ? "status-active"
                                        : "status-inactive"
                                        }>
                                            {item.status || (item.passed ? "PASSED" : "FAILED")}
                                    </span>
                                </div>

                                <div className="result-section">
                                    <span>Input</span>
                                    <p>{item.input}</p>
                                </div>

                                <div className="result-section">
                                    <span>Expected behaviour</span>
                                    <p>{item.expectedBehavior}</p>
                                </div>

                                <div className="result-section">
                                    <span>Generated output</span>
                                    <pre>{item.generatedOutput}</pre>
                                </div>

                                <div className="result-section">
                                    <span>Evaluation explanation</span>
                                    <p>{item.explanation}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Evaluations;