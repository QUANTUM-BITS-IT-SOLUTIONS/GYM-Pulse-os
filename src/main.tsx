import './lib/patchFetch'; // Retry-enabled fetch for flaky proxy
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
