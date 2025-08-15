const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

// This will hold the conversation history to provide context to the AI
const chatHistory = [];

/**
 * Appends a message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message text.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("message", sender);
  msgDiv.textContent = text;
  chatBox.appendChild(msgDiv);
  // Scroll to the bottom to show the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msgDiv;
}

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add the user's message to the chat box and history
  appendMessage("user", userMessage);
  chatHistory.push({ role: "user", content: userMessage });

  // Clear the input field
  input.value = "";

  // 2. Show a temporary "Thinking..." message
  const thinkingMessage = appendMessage("bot", "Gemini is thinking...");

  try {
    // 3. Send the message history to the backend
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages: chatHistory }),
    });

    const data = await response.json();

    if (response.ok) {
      // 4. When the response arrives, replace the "Thinking..." message
      // The backend API returns the response in the 'output' property
      const botResponse = data.output;
      if (botResponse) {
        thinkingMessage.textContent = botResponse;
        // Add the AI's response to the history for context in the next turn
        // The Gemini API uses 'model' for the assistant's role
        chatHistory.push({ role: "model", content: botResponse });
      } else {
        thinkingMessage.textContent = "Sorry, no response received.";
      }
    } else {
      const errorMessage = data.error || "Failed to get response from server.";
      thinkingMessage.textContent = errorMessage;
    }
  } catch (error) {
    console.error("Error fetching chat response:", error);
    thinkingMessage.textContent = "Failed to get response from server.";
  }
});
