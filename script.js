// Utility to parse input string into array of numbers
function parseArrayInput(input) {
  return input
    .split(/[\s,]+/)
    .map((x) => x.trim())
    .filter((x) => x.length > 0)
    .map((x) => Number(x))
    .filter((x) => !Number.isNaN(x));
}

// Global state for visualization
let steps = [];
let comparisons = 0;
let swaps = 0;
let currentStep = 0;
let timerId = null;

function setComplexityText(algo) {
  const el = document.getElementById("complexityText");
  if (algo === "quick") {
    el.innerHTML =
      "<strong>Quick Sort</strong><br>" +
      "Best Case: O(n log n)<br>" +
      "Average Case: O(n log n)<br>" +
      "Worst Case: O(n²)<br>" +
      "Space: O(log n) ";
  } else if (algo === "heap") {
    el.innerHTML =
      "<strong>Heap Sort</strong><br>" +
      "Best Case: O(n log n)<br>" +
      "Average Case: O(n log n)<br>" +
      "Worst Case: O(n log n)<br>" +
      "Space: O(1) ";
  }
}

// Render array as bars (final or current state)
function renderArray(arr, highlights = {}) {
  const container = document.getElementById("barsContainer");
  container.innerHTML = "";
  if (!arr || arr.length === 0) return;

  const maxVal = Math.max(...arr);
  const minVal = Math.min(...arr);
  const range = maxVal - minVal || 1;

  arr.forEach((val, idx) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    if (highlights.active && highlights.active.includes(idx)) {
      bar.classList.add("active");
    }
    if (highlights.pivot === idx) {
      bar.classList.add("pivot");
    }
    const heightPercent = ((val - minVal) / range) * 100;
    bar.style.height = 20 + heightPercent * 1.4 + "px";
    const label = document.createElement("span");
    label.textContent = val;
    bar.appendChild(label);
    container.appendChild(bar);
  });
}

function updateStats() {
  document.getElementById("comparisons").textContent = comparisons;
  document.getElementById("swaps").textContent = swaps;
}

// Play steps as animation according to chosen speed
function playSteps(speed) {
  const btnStart = document.getElementById("btnStart");
  if (!steps.length) return;
  clearInterval(timerId);
  currentStep = 0;
  btnStart.disabled = true;

  timerId = setInterval(() => {
    if (currentStep >= steps.length) {
      clearInterval(timerId);
      btnStart.disabled = false;
      return;
    }
    const step = steps[currentStep];
    renderArray(step.array, step.highlights || {});
    currentStep++;
  }, speed);
}

// Render all steps as a list (no auto-play)
function renderStepsList() {
  const list = document.getElementById("stepsList");
  list.innerHTML = "";
  if (!steps.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "No steps to show.";
    list.appendChild(p);
    return;
  }
  steps.forEach((step, index) => {
    const div = document.createElement("div");
    div.className = "step-item";
    div.textContent = `${index + 1}. ${step.text}`;
    list.appendChild(div);
  });
}

// Quick Sort implementation (records steps)
function quickSortWithSteps(arr) {
  steps = [];
  comparisons = 0;
  swaps = 0;

  function swap(a, i, j) {
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
    swaps++;
  }

  function partition(a, low, high) {
    const pivot = a[high];
    let i = low - 1;
    steps.push({
      array: [...a],
      text: `Choosing pivot ${pivot} at index ${high}`,
      highlights: { pivot: high },
    });
    for (let j = low; j < high; j++) {
      comparisons++;
      steps.push({
        array: [...a],
        text: `Compare a[${j}] = ${a[j]} with pivot ${pivot}`,
        highlights: { active: [j], pivot: high },
      });
      if (a[j] <= pivot) {
        i++;
        swap(a, i, j);
        steps.push({
          array: [...a],
          text: `Swap a[${i}] and a[${j}] since a[${j}] <= pivot`,
          highlights: { active: [i, j], pivot: high },
        });
      }
    }
    swap(a, i + 1, high);
    steps.push({
      array: [...a],
      text: `Place pivot at its correct position (index ${i + 1})`,
      highlights: { active: [i + 1], pivot: i + 1 },
    });
    return i + 1;
  }

  function quickSort(a, low, high) {
    if (low < high) {
      const pi = partition(a, low, high);
      steps.push({
        array: [...a],
        text: `Quick sort left part [${low}, ${pi - 1}]`,
        highlights: { active: [], pivot: pi },
      });
      quickSort(a, low, pi - 1);
      steps.push({
        array: [...a],
        text: `Quick sort right part [${pi + 1}, ${high}]`,
        highlights: { active: [], pivot: pi },
      });
      quickSort(a, pi + 1, high);
    }
  }

  const copy = [...arr];
  steps.push({
    array: [...copy],
    text: "Start Quick Sort on full array",
    highlights: {},
  });
  quickSort(copy, 0, copy.length - 1);
  steps.push({
    array: [...copy],
    text: "Array fully sorted using Quick Sort",
    highlights: {},
  });
  updateStats();
}

// Heap Sort implementation (records steps)
function heapSortWithSteps(arr, heapType = "max") {
  steps = [];
  comparisons = 0;
  swaps = 0;

  function swap(a, i, j) {
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
    swaps++;
  }

  function heapify(a, n, i) {
    let extreme = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;

    if (l < n) {
      comparisons++;
      if (heapType === "max") {
        if (a[l] > a[extreme]) {
          extreme = l;
        }
      } else {
        if (a[l] < a[extreme]) {
          extreme = l;
        }
      }
    }
    if (r < n) {
      comparisons++;
      if (heapType === "max") {
        if (a[r] > a[extreme]) {
          extreme = r;
        }
      } else {
        if (a[r] < a[extreme]) {
          extreme = r;
        }
      }
    }

    if (extreme !== i) {
      steps.push({
        array: [...a],
        text: `Heapify (${heapType} heap): swap a[${i}] = ${a[i]} with a[${extreme}] = ${a[extreme]}`,
        highlights: { active: [i, extreme] },
      });
      swap(a, i, extreme);
      heapify(a, n, extreme);
    }
  }

  const a = [...arr];
  const n = a.length;
  steps.push({
    array: [...a],
    text: `Build ${heapType === "max" ? "max" : "min"}-heap from array`,
    highlights: {},
  });

  // Build heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(a, n, i);
  }

  steps.push({
    array: [...a],
    text:
      heapType === "max"
        ? "Max-heap built, now repeatedly extract maximum"
        : "Min-heap built, now repeatedly extract minimum",
    highlights: {},
  });

  // Extract elements one by one
  for (let i = n - 1; i > 0; i--) {
    steps.push({
      array: [...a],
      text:
        heapType === "max"
          ? `Swap root (max) a[0] = ${a[0]} with a[${i}] = ${a[i]}`
          : `Swap root (min) a[0] = ${a[0]} with a[${i}] = ${a[i]}`,
      highlights: { active: [0, i] },
    });
    swap(a, 0, i);
    heapify(a, i, 0);
  }

  steps.push({
    array: [...a],
    text:
      heapType === "max"
        ? "Array fully sorted using Heap Sort (ascending result)"
        : "Array fully sorted using Heap Sort (descending result from min-heap)",
    highlights: {},
  });

  updateStats();
}

// Hook up UI
window.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("arrayInput");
  const algoSelect = document.getElementById("algorithm");
  const speedSelect = document.getElementById("speed");
  const heapTypeSelect = document.getElementById("heapType");
  const heapTypeWrapper = document.getElementById("heapTypeWrapper");
  const complexityCard = document.getElementById("complexityCard");
  const btnRandom = document.getElementById("btnRandom");
  const btnStart = document.getElementById("btnStart");
  const btnReset = document.getElementById("btnReset");

  algoSelect.addEventListener("change", () => {
    // Only update text if complexity card is already visible
    if (complexityCard.style.display !== "none") {
      setComplexityText(algoSelect.value);
    }
    if (algoSelect.value === "heap") {
      heapTypeWrapper.style.display = "block";
    } else {
      heapTypeWrapper.style.display = "none";
    }
  });

  // On first load, show/hide heap type depending on default algorithm
  if (algoSelect.value === "heap") {
    heapTypeWrapper.style.display = "block";
  } else {
    heapTypeWrapper.style.display = "none";
  }

  btnRandom.addEventListener("click", () => {
    const n = 10;
    const arr = [];
    for (let i = 0; i < n; i++) {
      arr.push(Math.floor(Math.random() * 90) + 10);
    }
    input.value = arr.join(", ");
    renderArray(arr);
    document.getElementById("stepText").textContent =
      "Random array generated. Click Start Visualization.";
    comparisons = 0;
    swaps = 0;
    updateStats();
  });

  btnStart.addEventListener("click", () => {
    clearInterval(timerId);
    const arr = parseArrayInput(input.value);
    if (arr.length === 0) {
      alert("Please enter at least one number.");
      return;
    }
    comparisons = 0;
    swaps = 0;
    const algo = algoSelect.value;
    // Show complexity only when a sort is actually run
    setComplexityText(algo);
    complexityCard.style.display = "block";
    if (algo === "quick") {
      quickSortWithSteps(arr);
    } else {
      const heapType = heapTypeSelect.value || "max";
      heapSortWithSteps(arr, heapType);
    }
    renderStepsList();
    // Start animated visualization with selected speed
    playSteps(Number(speedSelect.value));
    updateStats();
  });

  btnReset.addEventListener("click", () => {
    steps = [];
    clearInterval(timerId);
    currentStep = 0;
    renderArray([]);
    const list = document.getElementById("stepsList");
    list.innerHTML = '<p class="muted">Steps will appear here after you start sorting.</p>';
    comparisons = 0;
    swaps = 0;
    updateStats();
    // Hide complexity when reset
    complexityCard.style.display = "none";
  });
});


