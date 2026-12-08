import {
  $,
  num,
  norm,
  params,
  state,
  el,
  cls,
  link,
  btn,
  opt,
  bar,
  data,
  fail,
  save,
  table,
  today,
} from "./ui.mjs";
import * as M from "./model.mjs";

Promise.all([data(), data("config.json"), data("data/status.json")])
  .then(([rows, c, s]) => {
    let p = params(),
      q = $("q"),
      y = $("year"),
      o = $("result"),
      id = p.get("id"),
      limit = 60;
    rows.sort((a, b) => (b.end || b.start).localeCompare(a.end || a.start));
    for (let x of new Set(rows.map((r) => r.outcome)))
      opt(o, x, x + " · " + (c.outcomes[x] || x));
    for (let x of Object.keys(M.totals(rows)).reverse()) opt(y, x);
    q.value = p.get("q") || "";
    y.value = p.get("year") || "";
    o.value = p.get("outcome") || "";
    const closed = $("closed");
    closed.checked = p.get("closed") === "1";
    for (let name of [...c.examples, "Reset"])
      $("examples").append(
        btn(name, () => {
          q.value = name === "Reset" ? "" : name;
          y.value = o.value = "";
          closed.checked = false;
          draw();
        }),
      );
    function draw() {
      $("trend").href =
        "https://coolcode.ca/datadrawer/?" +
        new URLSearchParams({
          drawer: "mergers",
          id: o.value && o.value !== "Ongoing" ? o.value : "all",
          ...(y.value ? { to: y.value + "-01" } : {}),
        }) +
        "#explore";
      let words = norm(q.value).split(/\s+/),
        all = rows.filter(
          (r) =>
            (!closed.checked || !!r.end) &&
            (!o.value || o.value === r.outcome) &&
            words.every((w) => norm(r.parties + " " + r.industry).includes(w)),
        ),
        hits = all.filter((r) => !y.value || M.year(r) === y.value),
        r = hits.find((a) => a.id === id) || hits[0];
      id = r?.id || "";
      state({
        closed: closed.checked ? "1" : "0",
        q: q.value,
        year: y.value,
        outcome: o.value,
        id,
      });
      $("count").textContent = num(hits.length) + " matching reviews";
      $("more").hidden = limit >= hits.length;
      $("list").replaceChildren(
        ...hits.slice(0, limit).map((x) => {
          let b = btn(
            x.parties,
            () => {
              id = x.id;
              draw();
              $("detail").focus();
            },
            x === r,
          );
          b.className = "pick";
          b.append(el("small", (x.end || x.start) + " · " + x.outcome));
          return b;
        }),
      );
      let counts = M.totals(all);
      $("years").replaceChildren(
        ...Object.entries(counts)
          .reverse()
          .map(([year, n]) =>
            bar(
              btn(
                year,
                () => {
                  y.value = y.value === year ? "" : year;
                  draw();
                  $("count").scrollIntoView();
                },
                year === y.value,
              ),
              n,
              Math.max(...Object.values(counts)),
            ),
          ),
      );
      let d = $("detail");
      d.tabIndex = -1;
      d.replaceChildren();
      if (!r) {
        d.textContent = "Try a shorter party name or reset the filters.";
        return;
      }
      let days = M.duration(r);
      d.append(
        cls("span", "tag", c.outcomes[r.outcome] || r.outcome),
        el("h2", r.parties),
        el("p", "Industry (NAICS) " + r.industry + " · Outcome " + r.outcome),
        el("hr"),
        el("p", "Opened · " + (r.start || "Unavailable in the archive")),
        el("p", "Concluded · " + (r.end || "Still listed as ongoing")),
      );
      if (days !== null && days >= 0)
        d.append(cls("p", "big", num(days) + " calendar days"));
      d.append(
        el(
          "p",
          link(
            r.source
              ? "Find these parties in the archived report ↗"
              : "Find these parties in the current report ↗",
            c.reports[r.source],
          ),
        ),
        el("p", "Use the parties and date above to locate this row."),
        link(
          "Bureau position statements ↗",
          "https://competition-bureau.canada.ca/en/mergers-and-acquisitions/position-statements-regarding-concluded-merger-reviews",
        ),
        el("p", link("Link to this review", "#id=" + r.id)),
      );
      d.lastChild.firstChild.onclick = (e) => {
        e.preventDefault();
        q.value = y.value = o.value = "";
        closed.checked = false;
        draw();
        state({ id: r.id });
      };
    }
    q.oninput =
      closed.onchange =
      y.onchange =
      o.onchange =
        () => {
          id = "";
          limit = 60;
          draw();
        };
    $("more").onclick = () => {
      limit += 60;
      draw();
    };
    $("stamp").textContent =
      num(rows.length) + " report rows · Checked " + s.checked_at.slice(0, 10);
    draw();
    document.body.id = "ready";
  })
  .catch(fail);
