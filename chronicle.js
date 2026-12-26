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
  const thresholds = [...talents.querySelectorAll('[data-talent-threshold]')];
  const sort = talents.querySelector('[data-talent-sort]');
  const reset = talents.querySelector('[data-talent-reset]');
  const status = talents.querySelector('[data-talent-status]');
  const body = talents.querySelector('tbody');
  const items = [...talents.querySelectorAll('[data-talent-row]')].map(row => {
    const name = normalize(row.querySelector('[data-talent-name]').textContent);
    return { row, name, text: name + ' ' + normalize(row.querySelector('[data-talent-effect]').textContent),
      pin: row.querySelector('[data-talent-pin]') };
  });
  const byId = new Map(items.map(item => [item.row.id, item.row]));
  const collator = new Intl.Collator('ru', { sensitivity: 'base' });
  let activeSort = 'default';

  function reorder() {
    if (sort.value === activeSort) return;
    activeSort = sort.value;
    const ordered = activeSort === 'name' ? [...items].sort((a, b) =>
      collator.compare(a.name, b.name) || (a.row.id < b.row.id ? -1 : a.row.id > b.row.id ? 1 : 0)) : items;
    body.append(...ordered.map(item => item.row));
  }

  function updateTalents(scroll = false) {
    const words = normalize(search.value).split(' ');
    const threshold = thresholds.find(input => input.checked)?.value || '';
    const target = /^#tal-[0-9]{3}$/.test(location.hash)
      ? byId.get(location.hash.slice(1)) : null;
    let matches = 0;
    let pinned = false;
    for (const { row, text, pin } of items) {
      const match = (!stat.value || row.dataset.stat === stat.value)
        && (!threshold || row.dataset.threshold === threshold)
        && words.every(word => text.includes(word));
      if (match) matches++;
      const outside = !match && row === target;
      if (outside) pinned = true;
      row.hidden = !match && !outside;
      pin.hidden = !outside;
    }
    status.textContent = `Найдено ${matches} из ${items.length}.`
      + (!matches ? ' По фильтрам ничего не найдено.' : '')
      + (pinned ? ' Талант по ссылке показан вне фильтра и не входит в число найденных.' : '');
    if (scroll && target) target.scrollIntoView();
  }

  search.addEventListener('input', () => updateTalents());
  stat.addEventListener('change', () => updateTalents());
  for (const input of thresholds) input.addEventListener('change', () => updateTalents());
  sort.addEventListener('change', () => { reorder(); updateTalents(); });
  reset.addEventListener('click', () => {
    search.value = '';
    stat.value = '';
    for (const input of thresholds) input.checked = input.value === '';
    sort.value = 'default';
    reorder();
    updateTalents();
  });
  window.addEventListener('hashchange', () => updateTalents(true));
  controls.hidden = false;
  reorder();
  updateTalents();
}
