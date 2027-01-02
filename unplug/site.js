const selector = document.querySelector(".lang-select");
if (selector) {
  selector.addEventListener("change", (event) => {
    window.location.assign(event.target.value);
  });
}
