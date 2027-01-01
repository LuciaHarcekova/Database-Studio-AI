import { getRuntime } from "../utils/runtime";

export function RuntimeInfo() {
    const runtime = getRuntime();

    if (runtime.type === "web") {
        return (
            <section aria-label="Application runtime">
                <p>Running in browser</p>
            </section>
        );
    }

    const { api } = runtime;

    return (
        <section aria-label="Application runtime">
            <p>Running in Electron</p>

            <details>
                <summary>Runtime information</summary>

                <dl>
                    <dt>Platform</dt>
                    <dd>{api.platform}</dd>

                    <dt>Architecture</dt>
                    <dd>{api.architecture}</dd>

                    <dt>Electron</dt>
                    <dd>{api.versions.electron}</dd>

                    <dt>Chromium</dt>
                    <dd>{api.versions.chrome}</dd>

                    <dt>Node.js</dt>
                    <dd>{api.versions.node}</dd>
                </dl>
            </details>
        </section>
    );
}