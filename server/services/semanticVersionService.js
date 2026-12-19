const parseVersion = (version) => {
    const parts = version.split(".").map(Number);

    if (
        parts.length !== 3 ||
        parts.some(part => !Number.isInteger(part) || part < 0)
    ) {
        throw new Error("Invalid semantic version");
    }

    return {
        major: parts[0],
        minor: parts[1],
        patch: parts[2]
    };
};

const incrementVersion = (currentVersion, changeType) => {
    const { major, minor, patch } = parseVersion(currentVersion);

    switch (changeType) {
        case "MAJOR":
            return `${major + 1}.0.0`;

        case "MINOR":
            return `${major}.${minor + 1}.0`;

        case "PATCH":
            return `${major}.${minor}.${patch + 1}`;

        default:
            throw new Error("Invalid change type");
    }
};

const compareVersions = (versionA, versionB) => {
    const a = parseVersion(versionA);
    const b = parseVersion(versionB);

    if (a.major !== b.major) return a.major > b.major ? 1 : -1;
    if (a.minor !== b.minor) return a.minor > b.minor ? 1 : -1;
    if (a.patch !== b.patch) return a.patch > b.patch ? 1 : -1;

    return 0;
};

export { parseVersion, incrementVersion, compareVersions };