from source import *
import bs4, re, collections, hashlib


def parse(html, archive):
    s = bs4.BeautifulSoup(html, "html.parser")
    seen = collections.Counter()
    for tr in s.select("main table tr"):
        a = [" ".join(x.stripped_strings).replace("\xa0", " ") for x in tr.select("td")]
        if len(a) < 2:
            continue
        if archive:
            parties, code, result, end = a
            start = ""
        else:
            parties, start, end, code, result = a
        if end == "Ongoing":
            end = ""
        if start:
            dt.date.fromisoformat(start)
        if end:
            dt.date.fromisoformat(end + "-01" if len(end) == 7 else end)
        if not parties or not (start or end):
            raise ValueError(a)
        key = hashlib.sha256(
            (parties + "|" + (start or end) + "|" + code).encode()
        ).hexdigest()[:14]
        seen[key] += 1
        yield dict(
            id=key + "-" + str(seen[key]),
            parties=parties,
            industry=code,
            start=start,
            end=end,
            outcome=result,
            source=int(archive),
        )


def run():
    cfg = read(ROOT / "web/config.json")
    rows = []
    for i, url in enumerate(cfg["reports"]):
        html = (
            Path(os.environ["SEED"], ["merge", "arch"][i]).read_bytes()
            if "SEED" in os.environ
            else get(url)
        )
        records = list(parse(html, i))
        if len(records) < 100:
            raise ValueError("Truncated report")
        rows.extend(records)
    if (OUT / "index.json").exists() and len(rows) < 0.95 * len(
        read(OUT / "index.json")
    ):
        raise ValueError("Review lost records")
    write(OUT / "index.json", rows)
    status(len(rows))


if __name__ == "__main__":
    run()
