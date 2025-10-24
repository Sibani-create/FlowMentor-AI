// This code opens the sidebar when you click the "F" icon
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ tabId: tab.id });
});

// This function will be injected into the page to get its text
function getPageContent() {
  return document.body.innerText;
}

// This runs ONCE when the extension is installed
chrome.runtime.onInstalled.addListener(() => {
  // 1. The "Debug" option
  chrome.contextMenus.create({
    id: "askFlowMentor",
    title: "Ask FlowMentor AI about this code",
    contexts: ["selection"]
  });

  // 2. The "Get Code" option
  chrome.contextMenus.create({
    id: "getCodeFlowMentor",
    title: "FlowMentor: Get code for this component",
    contexts: ["selection"]
  });

  // 3. The "Page-Aware" option
  chrome.contextMenus.create({
    id: "pageContextMentor",
    title: "FlowMentor: Ask about this (with page context)",
    contexts: ["selection"]
  });
});

// This listens for when the user CLICKS ANY menu item
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  
  // --- Task 1: Debug Code ---
  if (info.menuItemId === "askFlowMentor" && info.selectionText) {
    // 1. Open the sidebar IMMEDIATELY (This is the fix)
    await chrome.sidePanel.open({ tabId: tab.id });
    // 2. Now set the storage
    await chrome.storage.local.set({
      task: 'debug',
      newCodeSnippet: info.selectionText
    });
  }

  // --- Task 2: Get Component Code ---
  if (info.menuItemId === "getCodeFlowMentor" && info.selectionText) {
    // 1. Open the sidebar IMMEDIATELY (This is the fix)
    await chrome.sidePanel.open({ tabId: tab.id });
    // 2. Now set the storage
    await chrome.storage.local.set({
      task: 'getCode',
      newCodeSnippet: info.selectionText
    });
  }

  // --- Task 3: NEW Page-Aware Assistant ---
  if (info.menuItemId === "pageContextMentor" && info.selectionText) {
    // 1. Open the sidebar IMMEDIATELY (This is the fix)
    await chrome.sidePanel.open({ tabId: tab.id });

    // 2. Now, do the slow tasks (executing script, etc.)
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: getPageContent
    });

    // 3. Save the user's question AND the full page text
    await chrome.storage.local.set({
      task: 'pageContext',
      pageQuestion: info.selectionText, 
      pageContext: result.result 
    });
  }
});