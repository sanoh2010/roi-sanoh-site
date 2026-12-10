(function () {
  function initLearningPanel() {
    const engine = window.RoiLearningEngine;
    if (!engine) return;

    const askInput = document.querySelector("#roi-ask-input");
    const askBtn = document.querySelector("#roi-ask-btn");
    const askOutput = document.querySelector("#roi-ask-output");

    const teachQ = document.querySelector("#roi-teach-q");
    const teachA = document.querySelector("#roi-teach-a");
    const teachBtn = document.querySelector("#roi-teach-btn");
    const listBox = document.querySelector("#roi-knowledge-list");

    function renderKnowledge() {
      if (!listBox) return;
      const state = engine.getState();
      if (!state.knowledge.length) {
        listBox.innerHTML = "<p>Aucune connaissance enregistrée pour l'instant.</p>";
        return;
      }
      listBox.innerHTML = state.knowledge
        .map(
          (item) =>
            `<div><strong>Q :</strong> ${item.question} <br><strong>R :</strong> ${item.answer} <em>(utilisé ${item.hits || 0} fois)</em></div>`
        )
        .join("<hr>");
    }

    if (askBtn && askInput) {
      askBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const res = engine.ask(askInput.value);
        if (askOutput) askOutput.textContent = res.answer;
        renderKnowledge();
      });
    }

    if (teachBtn && teachQ && teachA) {
      teachBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const saved = engine.teach(teachQ.value, teachA.value);
        if (saved) {
          teachQ.value = "";
          teachA.value = "";
          if (askOutput) askOutput.textContent = "Nouvelle connaissance enregistrée !";
          renderKnowledge();
        }
      });
    }

    renderKnowledge();
  }

  document.addEventListener("DOMContentLoaded", initLearningPanel);
})();
