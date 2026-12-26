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
  const checkboxes = [...talents.querySelectorAll('[data-talent-stat-checkbox]')];
  const directionGroup = talents.querySelector('[data-talent-direction-group]');
  const directionBoxes = directionGroup
    ? [...directionGroup.querySelectorAll('[data-talent-direction-checkbox]')] : [];
  const count = talents.querySelector('[data-talent-count]');
  const notice = talents.querySelector('[data-talent-notice]');
  const rows = [...talents.querySelectorAll('[data-talent-row]')];

  // A cached template without directions still supports the characteristic filter.
  if (controls && count && notice && (checkboxes.length || directionBoxes.length)) {
    const directionValues = new Set(directionBoxes.map(input => input.value));
    const hasDirections = directionBoxes.length === 8 && directionValues.size === 8
      && rows.every(row => {
        const tags = row.dataset.directions?.split(' ') || [];
        return tags.length > 0 && new Set(tags).size === tags.length
          && tags.every(tag => directionValues.has(tag));
      });
    function updateTalents(scroll = false) {
      const selected = new Set(checkboxes.filter(input => input.checked).map(input => input.value));
      const directions = new Set(hasDirections
        ? directionBoxes.filter(input => input.checked).map(input => input.value) : []);
      const target = /^#tal-[0-9]{3}$/.test(location.hash)
        ? document.getElementById(location.hash.slice(1)) : null;
      let matches = 0;
      let pinned = false;
      for (const row of rows) {
        const match = (!selected.size || selected.has(row.dataset.stat))
          && (!directions.size || row.dataset.directions.split(' ').some(tag => directions.has(tag)));
        if (match) matches++;
        if (!match && row === target) pinned = true;
        row.hidden = !match && row !== target;
      }
      count.textContent = (selected.size || directions.size) && matches ? 'Найдено талантов: ' + matches + '.' : '';
      notice.textContent = [
        !matches ? 'По фильтру ничего не найдено.' : '',
        pinned ? 'Талант по ссылке показан вне фильтра.' : ''
      ].filter(Boolean).join(' ');
      if (scroll && target && talents.contains(target)) target.scrollIntoView();
    }

    for (const input of [...checkboxes, ...(hasDirections ? directionBoxes : [])]) {
      input.addEventListener('change', () => updateTalents());
    }
    if (hasDirections) directionGroup.hidden = false;
    window.addEventListener('hashchange', () => updateTalents(true));
    controls.hidden = false;
    updateTalents();
  }
}
