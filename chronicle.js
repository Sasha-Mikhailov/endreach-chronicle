const normalize = text => text.toLowerCase().replaceAll("ё", "е").replace(/\s+/g, " ").trim();

const catalog = document.querySelector("#catalog");
if (catalog) {
  const search = catalog.querySelector("input");
  const cards = [...catalog.querySelectorAll(".card")];
  const groups = [...catalog.querySelectorAll("[data-catalog-group]")];
  const statusLine = catalog.querySelector('[role="status"]');

  if (cards.length) {
    search.hidden = false;
    const entries = cards.map(card => [card, normalize(`${card.textContent} ${card.dataset.searchTerms || ""}`)]);
    function filterCards() {
      const query = normalize(search.value);
      const words = query.split(" ");
      catalog.dataset.mode = query ? "records" : "atlas";
      let count = 0;
      for (const [card, text] of entries) {
        card.hidden = !words.every(word => text.includes(word));
        if (!card.hidden) count++;
      }
      for (const group of groups) group.hidden = !group.querySelector(".card:not([hidden])");
      statusLine.textContent = !count ? "Ничего не найдено. Измените запрос."
        : query ? `Найдено статей: ${count}` : "";
    }
    search.addEventListener("input", filterCards);
    for (const shelf of document.querySelectorAll("[data-catalog-shelf]")) {
      shelf.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !search.value) return;
        search.value = "";
        filterCards();
      });
    }
    filterCards();
  }
}

const talents = document.querySelector('[data-talents]');
if (talents) {
  const controls = talents.querySelector('[data-talent-filters]');
  const search = talents.querySelector('[data-talent-search]');
  const stat = talents.querySelector('[data-talent-stat]');
  const status = talents.querySelector('[data-talent-status]');
  const items = [...talents.querySelectorAll('[data-talent-row]')].map(row => [row, normalize(
    row.querySelector('[data-talent-name]').textContent + ' ' +
    row.querySelector('[data-talent-effect]').textContent
  )]);

  function updateTalents(scroll = false) {
    const words = normalize(search.value).split(' ');
    const target = /^#tal-[0-9]{3}$/.test(location.hash)
      ? document.getElementById(location.hash.slice(1)) : null;
    let matches = 0;
    let pinned = false;
    for (const [row, text] of items) {
      const match = (!stat.value || row.dataset.stat === stat.value) && words.every(word => text.includes(word));
      if (match) matches++;
      if (!match && row === target) pinned = true;
      row.hidden = !match && row !== target;
    }
    status.textContent = (matches ? 'Найдено талантов: ' + matches + '.' : 'По фильтрам ничего не найдено.')
      + (pinned ? ' Талант по ссылке показан отдельно.' : '');
    if (scroll && target && talents.contains(target)) target.scrollIntoView();
  }

  search.addEventListener('input', () => updateTalents());
  stat.addEventListener('change', () => updateTalents());
  window.addEventListener('hashchange', () => updateTalents(true));
  controls.hidden = false;
  updateTalents();
}
