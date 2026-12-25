import type {
    AggregationPipeline
} from "../types/aggregation.js";

const ALLOWED_STAGES = new Set([
    "$match",
    "$group",
    "$project",
    "$sort",
    "$limit",
    "$skip",
    "$count",
    "$unwind",
    "$addFields",
    "$set",
    "$unset",
    "$sample",
    "$bucket"
]);

export function validatePipeline(
    pipeline: AggregationPipeline
): void {
    if (!Array.isArray(pipeline)) {
        throw new Error(
            "Pipeline must be an array"
        );
    }

    if (pipeline.length > 50) {
        throw new Error(
            "Pipeline contains too many stages"
        );
    }

    for (const stage of pipeline) {
        if (
            !stage ||
            typeof stage !== "object" ||
            Array.isArray(stage)
        ) {
            throw new Error(
                "Invalid aggregation stage"
            );
        }

        const keys = Object.keys(stage);

        if (keys.length !== 1) {
            throw new Error(
                "Each stage must contain exactly one operator"
            );
        }

        if (!ALLOWED_STAGES.has(keys[0])) {
            throw new Error(
                `Unsupported aggregation stage: ${keys[0]}`
            );
        }
    }
}