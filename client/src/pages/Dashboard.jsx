import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FileText,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    GitBranch,
    FlaskConical,
    Plus,
    Play,
    Clock
} from "lucide-react";
import {
    getPrompts,
    getPromptVersions,
    getTestCases,
    getEvaluationHistory
} from "../services/api";

const Dashboard = () => {
    const navigate = useNavigate();

    const [prompts, setPrompts] = useState([]);
    const [latestEvaluation, setLatestEvaluation] = useState(null);
    const getEvaluationStatus = (evaluation) => {
        if (evaluation.errorTests > 0) return "ERROR";
        if (evaluation.failedTests > 0) return "FAILED";
        return "PASSED";
    };
    const [stats, setStats] = useState({
        prompts: 0,
        evaluations: 0,
        versions: 0,
        testCases: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const response = await getPrompts();
                const promptList = response.data || [];

                setPrompts(promptList);

                const details = await Promise.all(
                    promptList.map(async (prompt) => {
                        const [versions, testCases, evaluations] = await Promise.all([
                            getPromptVersions(prompt._id),
                            getTestCases(prompt._id),
                            getEvaluationHistory(prompt._id)
                    ]);

                        return {
                            versions: versions.data?.length || 0,
                            testCases: testCases.data?.length || 0,
                            evaluations: evaluations.evaluations || [],
                            promptTitle: prompt.title
                        };
                    })
                );

                const allEvaluations = details.flatMap((item) =>
                    item.evaluations.map((evaluation) => ({
                    ...evaluation,
                    promptTitle: item.promptTitle
                }))
            );

                allEvaluations.sort(
                    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                );

                setLatestEvaluation(allEvaluations[0] || null);

                setStats({
                    prompts: promptList.length,
                    evaluations: allEvaluations.length,
                    versions: details.reduce(
                        (total, item) => total + item.versions,
                    0
                    ),
                    testCases: details.reduce(
                        (total, item) => total + item.testCases,
                    0
                    )
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    const statCards = [
        {
            label: "Total prompts",
            value: stats.prompts,
            icon: FileText,
            color: "teal"
        },
        {
            label: "Evaluations",
            value: stats.evaluations,
            icon: CheckCircle2,
            color: "yellow"
        },
        {
            label: "Total versions",
            value: stats.versions,
            icon: GitBranch,
            color: "blue"
        },
        {
            label: "Test cases",
            value: stats.testCases,
            icon: FlaskConical,
            color: "pink"
        }
    ];

    return (
        <div className="dashboard">
            <section className="welcome-section">
                <h1>Welcome back, Pragyan</h1>
                <p>Manage, evaluate and version your prompts with confidence.</p>

                <div className="stats-grid">
                    {statCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div className="stat-card" key={card.label}>
                                <div>
                                    <h2>{card.value}</h2>
                                    <span>{card.label}</span>
                                </div>

                                <Icon
                                    size={27}
                                    className={`stat-icon ${card.color}`}
                                />
                            </div>
                        );
                    })}
                </div>
            </section>

            {error && (
                <div className="error-message">
                    {error}. Make sure your backend is running on port 5000.
                </div>
            )}

            <div className="dashboard-content">
                <section className="prompts-panel panel">
                    <div className="panel-header">
                        <h3>Your prompts</h3>

                        <button onClick={() => navigate("/prompts")}>
                            View all
                        </button>
                    </div>

                    {loading ? (
                        <div className="empty-state">Loading prompts...</div>
                    ) : prompts.length === 0 ? (
                        <div className="empty-state">
                            <FileText size={30} />
                            <p>No prompts created yet.</p>
                            <button
                                className="create-link"
                                onClick={() => navigate("/prompts/new")}
                            >
                                Create your first prompt
                            </button>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Prompt</th>
                                        <th>Identifier</th>
                                        <th>Version</th>
                                        <th>Updated</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {prompts.slice(0, 5).map((prompt, index) => (
                                        <tr
                                            key={prompt._id}
                                            onClick={() =>
                                                navigate(`/prompts/${prompt._id}`)
                                            }
                                        >
                                            <td>
                                                <div className="prompt-name">
                                                    <span className={`prompt-avatar avatar-${index % 4}`}>
                                                        {prompt.title?.slice(0, 2).toUpperCase()}
                                                    </span>
                                                    {prompt.title}
                                                </div>
                                            </td>

                                            <td>
                                                <span className="identifier">
                                                    {prompt.identifier}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="version-badge">
                                                    v{prompt.latestVersion}
                                                </span>
                                            </td>

                                            <td>
                                                {new Date(prompt.updatedAt).toLocaleDateString(
                                                    "en-IN",
                                                    {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric"
                                                    }
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <aside className="right-column">
                    <section className="panel evaluation-panel">
                        <div className="panel-header">
                            <h3>Latest evaluation</h3>
                        </div>

                        {latestEvaluation ? (
                        <div className="evaluation-empty">
                            <div className="evaluation-icon">
                                {getEvaluationStatus(latestEvaluation) === "PASSED" ? (
                                    <CheckCircle2 size={28} />
                                ) : getEvaluationStatus(latestEvaluation) === "FAILED" ? (
                                    <XCircle size={28} />
                                ) : (
                                    <AlertTriangle size={28} />
                    )}
                            </div>
                            <div>
                                <strong>{latestEvaluation.promptTitle}</strong>
                                <span className={`evaluation-status ${getEvaluationStatus(latestEvaluation).toLowerCase()}`}>
                                    {getEvaluationStatus(latestEvaluation)}
                                </span>
                                <p>
                                    Version {latestEvaluation.version} ·{" "}
                                    {latestEvaluation.passedTests}/{latestEvaluation.totalTests} tests passed
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="evaluation-empty">
                            <div className="evaluation-icon">
                                <CheckCircle2 size={28} />
                            </div>
                            <div>
                                <strong>No evaluations yet</strong>
                                <p>Your evaluation results will appear here.</p>
                            </div>
                        </div>
                    )}
                </section>

                <section className="panel quick-actions">
                    <div className="panel-header">
                        <h3>Quick actions</h3>
                    </div>

                    <button onClick={() => navigate("/prompts/new")}>
                        <Plus size={17} />
                        Create new prompt
                    </button>

                    <button onClick={() => navigate("/evaluations")}>
                        <Play size={17} />
                        Run evaluation
                    </button>

                    <button onClick={() => navigate("/test-cases")}>
                        <FlaskConical size={17} />
                        Add test case
                    </button>
                </section>
            </aside>
        </div>
    </div>
);
};

export default Dashboard;