
  document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const bars = document.getElementById('bars');
    const generateBtn = document.getElementById('generateBtn');
    const bubbleBtn = document.getElementById('bubbleBtn');
    const mergeBtn = document.getElementById('mergeBtn');
    const quickBtn = document.getElementById('quickBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const sizeSlider = document.getElementById('sizeSlider');
    const speedSlider = document.getElementById('speedSlider');
    const sizeVal = document.getElementById('sizeVal');
    const speedVal = document.getElementById('speedVal');

    // State
    let arr = [];
    let isSorting = false;
    let stopRequested = false;
    let paused = false;

    // helpers
    function randInt(min, max){ return Math.floor(Math.random()*(max-min+1))+min; }

    function computeBarWidth() {
      const gapTotal = Math.max(2, arr.length - 1) * 2; // rough gap estimate
      const containerWidth = Math.max(400, bars.clientWidth || 800);
      return Math.max(3, Math.floor((containerWidth - gapTotal) / arr.length));
    }

    function drawBars(colorMap = {}) {
      bars.innerHTML = '';
      const w = computeBarWidth();
      for (let i = 0; i < arr.length; i++) {
        const d = document.createElement('div');
        d.className = 'bar';
        d.style.height = arr[i] + 'px';
        d.style.width = w + 'px';
        d.style.backgroundColor = colorMap[i] || '';
        bars.appendChild(d);
      }
    }

    // sleep that respects pause & stop
    async function sleep(ms){
      const start = Date.now();
      while (Date.now() - start < ms) {
        if (stopRequested) break;
        while (paused) {
          await new Promise(r => setTimeout(r, 60));
          if (stopRequested) break;
        }
        if (stopRequested) break;
        await new Promise(r => setTimeout(r, 12));
      }
    }

    function setControlsForSorting() {
      isSorting = true;
      generateBtn.disabled = true;
      bubbleBtn.disabled = true;
      mergeBtn.disabled = true;
      quickBtn.disabled = true;
      sizeSlider.disabled = true;
      pauseBtn.disabled = false;
      resetBtn.disabled = false;
      pauseBtn.textContent = 'Pause';
      paused = false;
    }
    function setControlsIdle() {
      isSorting = false;
      generateBtn.disabled = false;
      bubbleBtn.disabled = false;
      mergeBtn.disabled = false;
      quickBtn.disabled = false;
      sizeSlider.disabled = false;
      pauseBtn.disabled = true;
      pauseBtn.textContent = 'Pause';
      paused = false;
      stopRequested = false;
    }

    // generate array
    function generateArray(size = parseInt(sizeSlider.value)) {
      if (isSorting) return;
      arr = [];
      for (let i = 0; i < size; i++) arr.push(randInt(20, 420));
      drawBars();
    }

    // Reset/stop
    async function resetAll() {
      // request stop and wait until algorithm loop finishes then generate new array
      stopRequested = true;
      paused = false;
      pauseBtn.textContent = 'Pause';
      // wait for sorting to acknowledge stop
      while (isSorting) {
        await new Promise(r => setTimeout(r, 40));
      }
      generateArray();
      setControlsIdle();
    }

    // Pause toggle
    function togglePause() {
      if (!isSorting) return;
      paused = !paused;
      pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    }

    // === Algorithms ===

    // Bubble Sort
    async function bubbleSort() {
      if (isSorting) return;
      setControlsForSorting();
      stopRequested = false;
      const n = arr.length;
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
          if (stopRequested) { setControlsIdle(); return; }
          const colors = {}; colors[j] = 'var(--cmp)'; colors[j+1] = 'var(--cmp)';
          drawBars(colors);
          await sleep(parseInt(speedSlider.value));
          if (stopRequested) { setControlsIdle(); return; }
          if (arr[j] > arr[j+1]) {
            [arr[j], arr[j+1]] = [arr[j+1], arr[j]];
            drawBars(colors);
            await sleep(parseInt(speedSlider.value));
          }
        }
        // last sorted element
        const colorsSorted = {}; for (let k = n - i - 1; k < n; k++) colorsSorted[k] = 'var(--done)';
        drawBars(colorsSorted);
        await sleep(Math.min(60, parseInt(speedSlider.value)));
      }
      // fully sorted
      const allDone = {}; for (let k = 0; k < n; k++) allDone[k] = 'var(--done)';
      drawBars(allDone);
      setControlsIdle();
    }

    // Merge Sort 
    async function mergeSortHandler() {
      if (isSorting) return;
      setControlsForSorting();
      stopRequested = false;
      await mergeSort(0, arr.length - 1);
      if (!stopRequested) {
        const allDone = {}; for (let k = 0; k < arr.length; k++) allDone[k] = 'var(--done)';
        drawBars(allDone);
      }
      setControlsIdle();
    }

    async function mergeSort(l, r) {
      if (stopRequested) return;
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      await mergeSort(l, m);
      if (stopRequested) return;
      await mergeSort(m+1, r);
      if (stopRequested) return;
      await merge(l, m, r);
    }

    async function merge(l, m, r) {
      if (stopRequested) return;
      const left = arr.slice(l, m+1);
      const right = arr.slice(m+1, r+1);
      let i = 0, j = 0, k = l;
      while (i < left.length && j < right.length) {
        if (stopRequested) return;
        // highlight current merging segment
        const colors = {}; for (let t=l; t<=r; t++) colors[t] = 'var(--merge)';
        drawBars(colors);
        await sleep(parseInt(speedSlider.value));
        if (left[i] <= right[j]) { arr[k++] = left[i++]; } else { arr[k++] = right[j++]; }
        // show the placed element briefly
        const colors2 = {}; colors2[k-1] = 'var(--cmp)'; drawBars(colors2);
        await sleep(Math.min(60, parseInt(speedSlider.value)));
      }
      while (i < left.length) {
        if (stopRequested) return;
        arr[k++] = left[i++];
        const colors3 = {}; colors3[k-1] = 'var(--cmp)'; drawBars(colors3);
        await sleep(Math.min(60, parseInt(speedSlider.value)));
      }
      while (j < right.length) {
        if (stopRequested) return;
        arr[k++] = right[j++];
        const colors4 = {}; colors4[k-1] = 'var(--cmp)'; drawBars(colors4);
        await sleep(Math.min(60, parseInt(speedSlider.value)));
      }
      // draw merged segment normal briefly
      const segColors = {}; for (let t=l; t<=r; t++) segColors[t] = '#7dd3fc'; drawBars(segColors);
      await sleep(Math.min(60, parseInt(speedSlider.value)));
    }

    // Quick Sort (async)
    async function quickSortHandler() {
      if (isSorting) return;
      setControlsForSorting();
      stopRequested = false;
      await quickSort(0, arr.length - 1);
      if (!stopRequested) {
        const allDone = {}; for (let k = 0; k < arr.length; k++) allDone[k] = 'var(--done)';
        drawBars(allDone);
      }
      setControlsIdle();
    }

    async function quickSort(low, high) {
      if (stopRequested) return;
      if (low < high) {
        const p = await partition(low, high);
        if (stopRequested) return;
        await quickSort(low, p-1);
        if (stopRequested) return;
        await quickSort(p+1, high);
      }
    }

    async function partition(low, high) {
      if (stopRequested) return low;
      const pivot = arr[high];
      let i = low - 1;
      for (let j = low; j < high; j++) {
        if (stopRequested) return low;
        const colors = {}; colors[j] = 'var(--cmp)'; colors[high] = 'var(--pivot)';
        drawBars(colors);
        await sleep(parseInt(speedSlider.value));
        if (stopRequested) return low;
        if (arr[j] < pivot) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          const swapped = {}; swapped[i] = swapped[j] = '#fda4af';
          swapped[high] = 'var(--pivot)';
          drawBars(swapped);
          await sleep(Math.min(80, parseInt(speedSlider.value)));
        }
      }
      [arr[i+1], arr[high]] = [arr[high], arr[i+1]];
      const done = {}; done[i+1] = 'var(--done)'; drawBars(done);
      await sleep(Math.min(80, parseInt(speedSlider.value)));
      return i+1;
    }

    // events
    generateBtn.addEventListener('click', () => generateArray());
    resetBtn.addEventListener('click', () => resetAll());
    pauseBtn.addEventListener('click', () => togglePause());
    bubbleBtn.addEventListener('click', () => bubbleSort());
    mergeBtn.addEventListener('click', () => mergeSortHandler());
    quickBtn.addEventListener('click', () => quickSortHandler());

    sizeSlider.addEventListener('input', () => {
      sizeVal.textContent = sizeSlider.value;
      if (!isSorting) generateArray();
    });

    speedSlider.addEventListener('input', () => {
      speedVal.textContent = speedSlider.value;
    });

    // init
    sizeVal.textContent = sizeSlider.value;
    speedVal.textContent = speedSlider.value;
    generateArray();
    setControlsIdle();


    window.addEventListener('resize', () => { if (!isSorting) drawBars(); });

  });
