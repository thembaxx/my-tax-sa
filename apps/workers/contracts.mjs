const clean = (v) =>
  typeof v === "string" && /[\p{L}\d]/u.test(v) && !/^(?:n\/a|null|none)$/i.test(v.trim())
    ? v.replace(/\s+/g, " ").trim()
    : "";
export function contracts(buffers) {
  const records = new Map();
  buffers.forEach((bytes, i) => {
    const file = JSON.parse(bytes.toString("utf8"));
    if (
      file.Publisher?.Name !== "National Treasury (South Africa)" ||
      !Array.isArray(file.Releases) ||
      file.Releases.length < [1525, 849][i]
    )
      throw Error("Incomplete eTenders export");
    const month = "2026-0" + (6 + i);
    for (const r of file.Releases) {
      if (!r.contracts?.length) continue;
      if (
        !/^ocds-9t57fa-[\w-]+$/.test(r.ocid) ||
        !clean(r.id) ||
        !Number.isFinite(Date.parse(r.date))
      )
        throw Error("Invalid contracting process");
      if (!r.date.startsWith(month + "-")) continue;
      for (const c of r.contracts) {
        if (!clean(c.id)) throw Error("Missing contract ID");
        const a = r.awards?.find((x) => clean(c.awardID) && x.id === c.awardID);
        const amount = c.value?.amount;
        const record = {
          month,
          ocid: r.ocid,
          release: r.id,
          date: r.date,
          id: c.id,
          buyer: clean(r.buyer?.name),
          description: clean(c.description) || clean(r.tender?.title) || clean(c.title),
          supplier: [
            ...new Set(a?.suppliers?.map((s) => clean(s.name) || clean(s.Name)).filter(Boolean)),
          ].join(", "),
          status: clean(c.status),
          amount: c.value?.currency === "ZAR" && Number.isFinite(amount) && amount > 1 ? amount : 0,
          conflict: !!a?.value && (a.value.currency !== "ZAR" || a.value.amount !== amount),
        };
        const key = r.ocid + "/" + c.id;
        const old = records.get(key);
        if (
          old &&
          Date.parse(old.date) === Date.parse(record.date) &&
          JSON.stringify(old) !== JSON.stringify(record)
        )
          throw Error("Conflicting contract releases");
        if (!old || Date.parse(old.date) < Date.parse(record.date)) records.set(key, record);
      }
    }
  });
  const rows = [...records.values()].sort(
    (a, b) =>
      b.date.localeCompare(a.date) || a.ocid.localeCompare(b.ocid) || a.id.localeCompare(b.id),
  );
  if (buffers.length !== 2 || rows.length < 14 || rows.length > 250)
    throw Error("Unexpected contract coverage");
  return rows;
}
