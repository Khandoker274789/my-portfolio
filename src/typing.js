// Typing effect: types a sentence, waits, deletes it, then moves to the next one.
export function startTyping(element, phrases) {
  let phraseIndex = 0; // which sentence we are on
  let charIndex = 0; // how many letters are visible
  let deleting = false;

  function tick() {
    const current = phrases[phraseIndex];

    if (!deleting) {
      charIndex++;
      element.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        return setTimeout(tick, 1600); // pause when the sentence is complete
      }
      return setTimeout(tick, 55);
    }

    charIndex--;
    element.textContent = current.slice(0, charIndex);
    if (charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length; // next sentence
      return setTimeout(tick, 350);
    }
    setTimeout(tick, 28);
  }

  tick();
}
