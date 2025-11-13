// cross_popup.js
(function () {
  window.showPopup = function (message = "Hello from popup-test repo!") {
    const div = document.createElement('div');
    div.style = "position:fixed;top:40%;left:50%;transform:translate(-50%,-50%);background:white;padding:20px;border:2px solid black;z-index:9999;font-family:sans-serif;";
    div.innerHTML = `${message} <br><br><button id='closePopup'>Close</button>`;
    document.body.appendChild(div);
    document.getElementById('closePopup').onclick = () => div.remove();
  };
})();
