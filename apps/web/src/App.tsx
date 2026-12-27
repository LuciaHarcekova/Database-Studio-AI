import { DataExplorer } from "./features/data-explorer/DataExplorer";
import "./App.css";

export default function App() {
    return (
        <div className="app">
            <header className="header">
                <h1>Database Studio AI</h1>
            </header>

            <DataExplorer />
        </div>
    );
}