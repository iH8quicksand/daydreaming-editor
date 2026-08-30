const dials = [];
let dialFont;
let dialScale = 1;
let columns = 1;
let wordBankData;
let wordLadder;
let textBuffer;
let nextWordChangeAt;
const wordHistories = new Map();

const DIALSPACING = 80;
const ROWSPACING = 340;
const LAYOUTPADDING = 24;
const CHARACTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BACKGROUNDCOLOR = 210;
const MINWORDCHANGELENGTH = 1000;
const MAXWORDCHANGELENGTH = 2000;
const WORDRESTLENGTH = 5000;


function preload() {
  // The version tag prevents an older word bank from sticking in the cache.
  wordBankData = loadStrings("words.txt?v=everyday1");
  dialFont = loadFont("assets/Helvetica.ttf")
}

function setup() {
  createCanvas(windowWidth, windowHeight);

  textFont(dialFont); // tells p5 what font to use moving forward

  textBuffer = [];
  wordLadder = new WordLadder(wordBankData);
  layoutDials();
  scheduleNextWordChange();
}

function draw() {
  background(BACKGROUNDCOLOR);

  dials.forEach(dial => {
    dial.update();  // Change position every frame
    dial.display(); // Draw current position
  });

  if (millis() >= nextWordChangeAt) {
    transformOneWord();
    scheduleNextWordChange();
  }
}


function windowResized() {
  layoutDials();
}

// this should put the dials in rows and columns to look like a text editor
function layoutDials() {
  const availableWidth = max(1, windowWidth - LAYOUTPADDING * 2);

  columns = max(1, floor(availableWidth / DIALSPACING));

  const rows = ceil(dials.length / columns);
  const requiredHeight = max(
    windowHeight,
    rows * ROWSPACING + LAYOUTPADDING * 2
  );

  resizeCanvas(windowWidth, requiredHeight);
  dialScale = 1;

  const columnSpacing = DIALSPACING * dialScale;
  const rowSpacing = ROWSPACING * dialScale;
  const startX = LAYOUTPADDING + columnSpacing / 2;
  const startY = LAYOUTPADDING + rowSpacing / 2;

  dials.forEach((dial, i) => {
    dial.x = startX + (i % columns) * columnSpacing;
    dial.y = startY + floor(i / columns) * rowSpacing;
  });
}

function addDial(character) {
  const dial = new Dial(0, 0);
  dials.push(dial);
  textBuffer.push(character);
  dial.moveTo(character);

  layoutDials();
  followNewestDial();
}

function removeLastDial() {
  if (dials.length === 0) return;

  dials.pop();
  textBuffer.pop();
  layoutDials();
}

function followNewestDial() {
  const newestDial = dials[dials.length - 1];
  if (!newestDial) return;

  const dialBottom = newestDial.y + ROWSPACING / 2;
  const viewportBottom = window.scrollY + windowHeight;

  if (dialBottom > viewportBottom) {
    window.scrollTo({
      top: dialBottom - windowHeight,
      behavior: "smooth"
    });
  }
}

function scheduleNextWordChange() {
  nextWordChangeAt = millis() + random(
    MINWORDCHANGELENGTH,
    MAXWORDCHANGELENGTH
  );
}

function transformOneWord() {
  const choices = [];

  for (const wordInfo of wordsInBuffer()) {
    const history = historyFor(wordInfo);
    if (millis() < history.canChangeAgainAt) continue;

    const neighbors = wordLadder.neighborsOf(wordInfo.word);
    let candidates = neighbors.filter(word => !history.visited.has(word));

    // Only backtrack when this word has no unvisited neighbor.
    if (candidates.length === 0) {
      candidates = neighbors.filter(word => word !== history.previous);
    }
    if (candidates.length === 0) {
      candidates = neighbors;
    }

    if (candidates.length > 0) {
      choices.push({ wordInfo, history, candidates });
    }
  }

  if (choices.length === 0) return;

  const choice = random(choices);
  const nextWord = random(choice.candidates);
  const changedLetter = differingLetterIndex(choice.wordInfo.word, nextWord);

  setDialToChar(choice.wordInfo.start + changedLetter, nextWord[changedLetter]);
  choice.history.previous = choice.wordInfo.word;
  choice.history.visited.add(nextWord);
  choice.history.canChangeAgainAt = millis() + WORDRESTLENGTH;
}

function wordsInBuffer() {
  const words = [];
  let start = 0;

  while (start < textBuffer.length) {
    while (start < textBuffer.length && !isLetter(textBuffer[start])) start++;
    if (start >= textBuffer.length) break;

    let end = start;
    while (end < textBuffer.length && isLetter(textBuffer[end])) end++;

    words.push({
      start,
      word: textBuffer.slice(start, end).join("")
    });
    start = end;
  }

  return words;
}

function isLetter(character) {
  return character >= "A" && character <= "Z";
}

function historyFor(wordInfo) {
  let history = wordHistories.get(wordInfo.start);

  if (!history || !history.visited.has(wordInfo.word)) {
    history = {
      previous: null,
      visited: new Set([wordInfo.word]),
      canChangeAgainAt: 0
    };
    wordHistories.set(wordInfo.start, history);
  }

  return history;
}

function differingLetterIndex(firstWord, secondWord) {
  for (let i = 0; i < firstWord.length; i++) {
    if (firstWord[i] !== secondWord[i]) return i;
  }
  return -1;
}

function userChangedText() {
  wordHistories.clear();
  scheduleNextWordChange();
}

function keyPressed(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return true;
  }

  if (event.key === "Backspace") {
    removeLastDial();
    userChangedText();
    return false;
  }

  // Consume printable keys even when the dial does not support them.
  // This prevents browser actions such as Space scrolling or / opening search.
  if (event.key.length === 1) {
    const character = event.key.toUpperCase();

    if (CHARACTERS.includes(character)) {
      addDial(character);
      userChangedText();
    }

    return false;
  }

  return true;
}

function setDialToChar(index, char) {
  if (index >= 0 && index < dials.length && CHARACTERS.includes(char)) {
    textBuffer[index] = char;
    dials[index].moveTo(char);
  }
}
