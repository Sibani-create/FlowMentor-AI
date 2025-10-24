document.addEventListener('DOMContentLoaded', () => {

  // --- PASTE YOUR KEY HERE (ONLY ONCE) ---
  const YOUR_API_KEY = "AIzaSyCcsFxbP_Gn3WBy93C8IM9janj6QCLo25Q";
  // -------------------------------------

  const startButton = document.getElementById('start-button');
  const userInputElement = document.getElementById('user-input');
  const outputArea = document.getElementById('output-area');
  const loader = document.getElementById('loader');

  // --- HELPER FUNCTIONS for Loader ---
  function showLoading() {
    outputArea.classList.add('hidden');
    loader.classList.remove('hidden');
  }
  function showOutput() {
    loader.classList.add('hidden');
    outputArea.classList.remove('hidden');
  }

  // --- SINGLE, SHARED HELPER FUNCTION ---
  async function callGeminiAPI(promptText) {
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${YOUR_API_KEY}`;
    const requestBody = {"contents": [{"parts": [{"text": promptText}]}]};
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(requestBody)
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Google API error: ${errorData.error.message}`);
    }
    const data = await response.json();
    if (data.candidates && data.candidates[0]) {
      return data.candidates[0].content.parts[0].text.trim();
    } else {
      throw new Error("The AI returned an empty response.");
    }
  }

  // --- LOGIC 1: "Analyze Project" Button ---
  startButton.addEventListener('click', async () => {
    const userInput = userInputElement.value; 
    if (!userInput) {
      outputArea.innerHTML = "<p>Please enter a project idea...</p>";
      return; 
    }
    try {
      showLoading(); 
      const analysisPrompt = `
        You are a tech stack analyzer. Analyze this text/code: "${userInput}".
        Respond with ONLY the primary stack name (e.g., 'React', 'Django', 'Streamlit', 'Python', 'HTML/CSS').
        Do NOT add any other text.
      `;
      const techStack = await callGeminiAPI(analysisPrompt);
      await chrome.storage.local.set({ projectStack: techStack.replace(/<[^>]*>?/gm, '') });
      
      const planPrompt = `
        You are an expert ${techStack} mentor. 
        Generate a 5-step project plan for a beginner.
        Format your response as clean HTML.
        - Use <h4> for step titles.
        - Use <ul> and <li> for bullet points.
        - **For each step, provide a small, relevant code snippet using <code> blocks.**
        - Use <strong> for important words.
        - Give a final <h4> warning about temporary tools like <code>ngrok</code>.
      `;
      const finalPlan = await callGeminiAPI(planPrompt);
      outputArea.innerHTML = finalPlan;
      showOutput(); 
    } catch (e) {
      outputArea.innerHTML = `<p>An error occurred: ${e.message}.</p>`;
      showOutput(); 
    }
  });


  // --- UNIFIED FUNCTION TO HANDLE ALL TASKS ---
  async function handleTask(taskData) {
    const { task, newCodeSnippet, pageQuestion, pageContext } = taskData;
    
    // --- Task 1: Debug Code ---
    if (task === 'debug') {
      showLoading(); 
      try {
        const data = await chrome.storage.local.get("projectStack");
        const stack = data.projectStack || 'general';
        const debugPrompt = `
          You are an expert ${stack} mentor.
          My user highlighted this code snippet: <code>${newCodeSnippet}</code>.
          Format your response as clean HTML.
          - Start with a <p> tag explaining what the code is or what the error means.
          - If it's a good snippet, provide a <ul> list on how to use it in their ${stack} project.
          - If it's an error, explain how to fix it.
        `;
        const debugAnswer = await callGeminiAPI(debugPrompt);
        outputArea.innerHTML = debugAnswer;
      } catch (e) {
        outputArea.innerHTML = `<p>An error occurred: ${e.message}</p>`;
      } finally {
        showOutput();
        await chrome.storage.local.remove(['task', 'newCodeSnippet', 'pageQuestion', 'pageContext']);
      }
    }

    // --- Task 2: Get Component Code ---
    if (task === 'getCode') {
      showLoading();
      try {
        const data = await chrome.storage.local.get("projectStack");
        const stack = data.projectStack || 'general';
        const getCodePrompt = `
          You are an expert ${stack} developer.
          A user highlighted this HTML code: <code>${newCodeSnippet}</code>.
          Your job is to recreate this component. Format as clean HTML.
          - Provide the <h4>HTML</h4>, <h4>CSS</h4>, and <h4>JavaScript</h4>.
        `;
        const codeAnswer = await callGeminiAPI(getCodePrompt);
        outputArea.innerHTML = codeAnswer;
      } catch (e) {
        outputArea.innerHTML = `<p>An error occurred: ${e.message}</p>`;
      } finally {
        showOutput();
        await chrome.storage.local.remove(['task', 'newCodeSnippet', 'pageQuestion', 'pageContext']);
      }
    }

    // --- Task 3: Page-Aware Assistant (NOW WITH AUTO-DETECT) ---
    if (task === 'pageContext') {
      showLoading();
      try {
        const context = pageContext || "No page context was provided";
        
        // THIS IS THE NEW, SMARTER PROMPT
        const prompt = `
          You are a helpful, multipurpose AI assistant.
          The user is on a webpage with this content (first 4000 chars): "${context.substring(0, 4000)}..."
          
          The user highlighted this specific text: "${pageQuestion}"
          
          Your task is to analyze the highlighted text and perform the most logical action.
          Format your response as clean HTML (<p>, <ul>, <li>, <strong>).

          Here is your logic:
          1.  **If the highlighted text appears to be in a foreign language (not English):** Automatically translate it to English. Start with a <p> tag saying "Here is the translation:".
          
          2.  **If the highlighted text mentions 'hackathon', 'challenge', 'theme', or 'problem statement':** Act as a brainstorming partner. Provide 5 project ideas based on the *page context* and the *highlighted text*. Start with <h4>Hackathon Ideas</h4>.
          
          3.  **If the highlighted text is a question about security (e.g., "is this site safe?", "should I enter my password?", "is this a scam?"):** Analyze the *page context* for scam signals (urgency, bad grammar, password requests) and give a security opinion. Start with <h4>Security Analysis</h4>.
          
          4.  **If the highlighted text is a long paragraph (more than 50 words):** Automatically summarize it. Start with <h4>Summary</h4>.
          
          5.  **For any other query:** Answer the user's question ("${pageQuestion}") using the *page context* for help.
        `;
        
        const answer = await callGeminiAPI(prompt);
        outputArea.innerHTML = answer;

      } catch (e) {
        outputArea.innerHTML = `<p>An error occurred: ${e.message}</p>`;
      } finally {
        showOutput();
        await chrome.storage.local.remove(['task', 'newCodeSnippet', 'pageQuestion', 'pageContext']);
      }
    }
  }

  // --- Listener for changes *while open* ---
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.task?.newValue) {
      chrome.storage.local.get(['task', 'newCodeSnippet', 'pageQuestion', 'pageContext']).then(handleTask);
    }
  });

  // --- Check for tasks *on load* ---
  async function checkTaskOnLoad() {
    const data = await chrome.storage.local.get(['task', 'newCodeSnippet', 'pageQuestion', 'pageContext']);
    if (data.task) {
      handleTask(data);
    }
  }

  checkTaskOnLoad();
});