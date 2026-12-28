import React from "react";
import { createRoot } from "react-dom/client";
import App from "./ui/App";
import { RuntimeBoundary, WebGLUnavailable } from "./ui/RuntimeBoundary";
import { supportsWebGL } from "./core/webgl";
import "./styles.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("AEROVYRA root element was not found.");
}

const root = createRoot(rootElement);

root.render(
  <React.StrictMode>
    {supportsWebGL() ? (
      <RuntimeBoundary>
        <App />
      </RuntimeBoundary>
    ) : (
      <WebGLUnavailable />
    )}
  </React.StrictMode>,
);
