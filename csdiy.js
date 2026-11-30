(() => {
  const filters = document.querySelector(".guide-filters");
  if (!filters) return;
  const query = filters.elements.namedItem("q");
  const topic = filters.elements.namedItem("topic");
  const clear = filters.querySelector("button");
  const empty = document.querySelector(".guide-empty");
  const count = document.querySelector(".guide-count");
  const normalize = text => text.normalize("NFKC").toLowerCase().replace(/[\s.\-_:：·/]+/g, "");
  const groups = Array.from(document.querySelectorAll("[data-guide-topic]"), group => ({
    node: group,
    courses: Array.from(group.querySelectorAll("li"), node => ({
      node, text: normalize(node.dataset.terms)
    }))
  }));
  function apply() {
    const tokens = query.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    let total = 0;
    let subjects = 0;
    for (const group of groups) {
      const selected = !topic.value || topic.value === group.node.id;
      let matches = 0;
      for (const course of group.courses) {
        const visible = selected && tokens.every(token => course.text.includes(token));
        course.node.hidden = !visible;
        if (visible) matches++;
      }
      group.node.hidden = matches === 0;
      if (matches) subjects++;
      total += matches;
    }
    count.textContent = total ? '共 ' + total + ' 门课程，涵盖 ' + subjects + ' 个主题。' : '没有找到符合条件的课程。';
    empty.hidden = total !== 0;
    clear.hidden = !query.value && !topic.value;
  }
  function reset() {
    query.value = "";
    topic.value = "";
    apply();
    query.focus();
  }
  filters.addEventListener("submit", event => { event.preventDefault(); apply(); });
  filters.addEventListener("reset", event => { event.preventDefault(); reset(); });
  empty.querySelector("button").addEventListener("click", reset);
  query.addEventListener("input", apply);
  topic.addEventListener("change", apply);
  filters.hidden = false;
  apply();
  window.addEventListener("pageshow", apply);
})();
