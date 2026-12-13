import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/400-italic.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/kalam/700.css";
import "katex/dist/katex.min.css";
import "./theme/global.css";
import "./theme/shell.css";
import "./theme/content.css";
import "./theme/widgets.css";
import "./pip/pip.css";
import "./theme/home.css";
import { App } from "./app/App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
