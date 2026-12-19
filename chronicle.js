const catalog = document.querySelector("#catalog");
const search = catalog.querySelector("input");
const cards = [...catalog.querySelectorAll(".card")];
const statusLine = catalog.querySelector('[role="status"]');
const normalize = text => text.toLowerCase().replaceAll("ё", "е").replace(/\s+/g, " ").trim();

if (cards.length) {
  search.hidden = false;
  const entries = cards.map(card => [card, normalize(card.textContent)]);
  function filterCards() {
    const words = normalize(search.value).split(" ");
    let count = 0;
    for (const [card, text] of entries) {
      card.hidden = !words.every(word => text.includes(word));
      if (!card.hidden) count++;
    }
    statusLine.textContent = !count ? "Ничего не найдено. Измените запрос."
      : search.value ? `Найдено статей: ${count}` : "";
  }
  search.addEventListener("input", filterCards);
  filterCards();
}
