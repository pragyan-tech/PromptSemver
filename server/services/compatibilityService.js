import { parseVersion, compareVersions } from "./semanticVersionService.js";

const isCompatible = (requiredVersion, actualVersion) => {
    if (!requiredVersion.startsWith("^")) {
        throw new Error("Only caret (^) version constraints are supported");
    }

    const minimumVersion = requiredVersion.slice(1);

    const minimum = parseVersion(minimumVersion);
    const actual = parseVersion(actualVersion);

    if (minimum.major === 0) {
        throw new Error("Caret constraints for major version 0 are not supported yet");
    }

    const sameMajor = minimum.major === actual.major;
    const meetsMinimum = compareVersions(actualVersion, minimumVersion) >= 0;

    return sameMajor && meetsMinimum;
};

export { isCompatible };