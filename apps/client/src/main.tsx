import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { FinisherPreview } from "./features/finisher/FinisherPreview.tsx";
import "./styles/global.css";

const params = new URLSearchParams(location.search);
const preview = import.meta.env.DEV ? params.get("finisher") : null;

createRoot(document.getElementById("root")!).render(
  preview ? <FinisherPreview trait={preview} deck={params.get("deck") ?? "naruto"} /> : <App />,
);
