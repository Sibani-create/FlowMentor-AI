# FlowMentor AI: The Hybrid AI Project Mentor

My submission for the Google Chrome Built-in AI Challenge 2025, competing in the **"Best Hybrid AI Application"** category.

**Video Demo:**

## 1. The Problem

New developers and students get stuck. They don't know the best tools (like Vercel vs. ngrok), what code to write next, or how to understand new codebases. They are often forced to use generic AI assistants that lack project-specific or page-specific context.

## 2. The "Hybrid AI" Solution

FlowMentor AI is a "Hybrid AI" Chrome extension that acts as an all-in-one mentor, combining the power of the **Gemini Developer API** with Chrome's native APIs.

We made a deliberate engineering choice to use the "Hybrid AI Strategy" (using the Gemini API) instead of the on-device model, which has a 16GB RAM requirement. This ensures that FlowMentor AI is **accessible to all users**, regardless of their hardware.

## 3. Key Features

FlowMentor AI provides a full suite of tools to guide a user from idea to deployment:

* **Adaptive Project Analyzer:** A user describes a project (e.g., "React blog"). The AI analyzes the stack and generates a custom 5-step plan, complete with starter code snippets.
* **Context-Aware Debugger:** Right-click any code or error message on the web and select "Ask FlowMentor AI." The mentor, *remembering* your project stack (e.g., "React"), provides a relevant, contextual explanation.
* **Component Code Generator:** Right-click any HTML on a webpage and select "FlowMentor: Get code." The AI will write the HTML, CSS, and JS to recreate that component.
* **Page-Aware General Assistant:** The most powerful feature. Highlight *any* text and select "Ask... (with page context)" to:
    * **Translate** foreign text.
    * **Brainstorm** hackathon ideas from a theme.
    * **Analyze** a page for security risks.
    * **Summarize** long articles.

## 4. APIs Used

* **Google Gemini API (Cloud):** The "brain" of our hybrid application (`gemini-2.5-flash`).
* **Chrome Side Panel API:** Hosts the extension's UI.
* **Chrome Storage API:** Provides "memory" to store the `projectStack` and manage tasks.
* **Chrome Context Menus API:** Creates the multi-function right-click menu.
* **Chrome Scripting API:** Injects scripts to read page content for the "Page-Aware" assistant.

## 🚀 How to Install and Test (For Judges)

**The application must be loaded locally as an unpacked extension. You must provide your own Google AI API key to test.**

1.  **Download:** Download this repository as a ZIP file and unzip it.
2.  **Load Extension:**
    * Open Google Chrome and go to `chrome://extensions`.
    * Turn on **"Developer mode"** (top-right switch).
    * Click **"Load unpacked"** and select the unzipped project folder.
3.  **Add API Key (Critical):**
    * Open the `sidebar.js` file in any text editor.
    * Go to the top (around line 4) and **paste your personal Google AI Studio API key** into the `YOUR_API_KEY` variable.
    * Save the file.
4.  **Reload & Test:**
    * Go back to your `chrome://extensions` page.
    * Click the **reload icon** (the circling arrow) on the "FlowMentor AI" card.
    * The extension is now fully working! Go to any website and click the "F" icon to start.
