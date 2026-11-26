import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/nunito/wght.css";
import "@fontsource/caveat/600.css";
import "@fontsource/patrick-hand/400.css";
import "./styles/app.css";
import { App } from "./App";
import { initSync } from "./lib/sync";

initSync();

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
