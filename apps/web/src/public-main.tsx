import React from "react";
import { createRoot } from "react-dom/client";
import { PublicClientApp } from "./nice2/PublicClientApp";
import "./nice2/publicClient/publicClient.css";

document.documentElement.lang = "en";
document.title = "Nice2 — One you. Many lives.";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode><PublicClientApp /></React.StrictMode>,
);
