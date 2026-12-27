import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/lilita-one";
import "@fontsource-variable/rubik";
import "@fontsource-variable/jetbrains-mono";
import "katex/dist/katex.min.css";
import "./theme/global.css";
import "./theme/shell.css";
import "./theme/garden.css";
import "./theme/burrow.css";
import "./theme/run.css";
import "./theme/widgets.css";
import "./theme/code.css";
import "./pip/pip.css";
import { App } from "./app/App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
