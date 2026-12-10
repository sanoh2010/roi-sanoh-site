(function () {
  const STORAGE_KEY = "roi_sanoh_learned_memory_v1";

  const defaultMemory = {
    knowledge: [
      {
        question: "qui es-tu",
        answer: "Je suis l'assistant du site officiel Roi Sanoh.",
        hits: 0,
        updatedAt: Date.now()
      }
    ],
    interactions: [],
    preferences: {
      voiceEnabled: true,
      language: "fr"
    }
  };

  function normalizeText(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s?]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function loadMemory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultMemory);
      const parsed = JSON.parse(raw);
      return {
        knowledge: Array.isArray(parsed.knowledge) ? parsed.knowledge : defaultMemory.knowledge,
        interactions: Array.isArray(parsed.interactions) ? parsed.interactions : [],
        preferences: Object.assign({}, defaultMemory.preferences, parsed.preferences || {})
      };
    } catch (e) {
      return structuredClone(defaultMemory);
    }
  }

  function saveMemory(memory) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
      document.dispatchEvent(new CustomEvent("roi:memoryUpdated", { detail: memory }));
      return true;
    } catch (e) {
      console.error("Erreur sauvegarde mémoire:", e);
      return false;
    }
  }

  function similarityScore(a, b) {
    const wordsA = new Set(normalizeText(a).split(" ").filter(Boolean));
    const wordsB = new Set(normalizeText(b).split(" ").filter(Boolean));
    if (!wordsA.size || !wordsB.size) return 0;
    let common = 0;
    wordsA.forEach((w) => {
      if (wordsB.has(w)) common += 1;
    });
    return common / Math.max(wordsA.size, wordsB.size);
  }

  const LearningEngine = {
    getState() {
      return loadMemory();
    },

    teach(question, answer) {
      const q = (question || "").trim();
      const a = (answer || "").trim();
      if (!q || !a) return null;

      const mem = loadMemory();
      const normQ = normalizeText(q);
      const existing = mem.knowledge.find((item) => normalizeText(item.question) === normQ);

      if (existing) {
        existing.question = q;
        existing.answer = a;
        existing.updatedAt = Date.now();
      } else {
        mem.knowledge.push({
          question: q,
          answer: a,
          hits: 0,
          updatedAt: Date.now()
        });
      }

      saveMemory(mem);
      return mem;
    },

    ask(promptText) {
      const text = (promptText || "").trim();
      if (!text) return { answer: "", learned: false, score: 0 };

      const mem = loadMemory();
      let bestItem = null;
      let bestScore = 0;

      for (const item of mem.knowledge) {
        const score = similarityScore(text, item.question);
        if (score > bestScore) {
          bestScore = score;
          bestItem = item;
        }
      }

      const matched = bestItem && bestScore >= 0.4;
      const response = matched
        ? bestItem.answer
        : "Je n'ai pas encore appris cette réponse. Tu peux me l'enseigner juste en dessous !";

      if (matched && bestItem) {
        bestItem.hits = (bestItem.hits || 0) + 1;
        bestItem.updatedAt = Date.now();
      }

      mem.interactions.unshift({
        question: text,
        answer: response,
        learned: matched,
        score: Number(bestScore.toFixed(2)),
        timestamp: Date.now()
      });
      mem.interactions = mem.interactions.slice(0, 100);
      saveMemory(mem);

      return { answer: response, learned: matched, score: bestScore };
    },

    exportJson() {
      return JSON.stringify(loadMemory(), null, 2);
    },

    importJson(jsonText) {
      const parsed = JSON.parse(jsonText);
      const clean = {
        knowledge: Array.isArray(parsed.knowledge) ? parsed.knowledge : [],
        interactions: Array.isArray(parsed.interactions) ? parsed.interactions : [],
        preferences: Object.assign({}, defaultMemory.preferences, parsed.preferences || {})
      };
      saveMemory(clean);
      return clean;
    }
  };

  window.RoiLearningEngine = LearningEngine;
})();
