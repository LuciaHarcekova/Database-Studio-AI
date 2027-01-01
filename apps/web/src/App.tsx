import { DataExplorer } from "./features/data-explorer/DataExplorer";
import { RuntimeInfo } from "./components/RuntimeInfo";
import "./App.css";

export default function App() {
    return (
        <div className="app">
            <header>
                <h1>Database Studio AI</h1>
                <RuntimeInfo />
            </header>

            <DataExplorer />
        </div>
    );
}