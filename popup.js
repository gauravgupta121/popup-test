// cross_popup.js
(function () {
  function showPopup(message = "Hello from popup-test repo!") {
    const div = document.createElement('div');
    div.style = `
      position: fixed;
      top: 40%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      padding: 20px;
      border: 2px solid black;
      z-index: 9999;
      font-family: sans-serif;
      box-shadow: 0 0 10px rgba(0,0,0,0.2);
      border-radius: 8px;
    `;
    div.innerHTML = `
      <div>${message}</div>
      <br>
      <button id="closePopup">Close</button>
    `;
    document.body.appendChild(div);
    document.getElementById('closePopup').onclick = () => div.remove();
  }

  // Show popup automatically when script loads
  window.addEventListener('DOMContentLoaded', () => {
    showPopup();
  });

  // Optionally still expose it globally for manual use
  window.showPopup = showPopup;
})();
