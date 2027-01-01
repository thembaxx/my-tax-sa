import { connect } from "./store.mjs";
import { names, runDue } from "./feeds.mjs";
const db = await connect();
try {
  const [action, id] = process.argv.slice(2);
  if ((action === "approve" || action === "inspect") && id) {
    const [report] = await db.query("SELECT * FROM report_versions WHERE id=$1", [id]);
    if (action === "approve") await (report ? db.feeds : db).approve(id);
    else
      console.log(
        JSON.stringify(
          report ?? (await db.query("SELECT * FROM finance_versions WHERE id=$1", [id]))[0],
        ),
      );
  } else if (names.includes(action)) console.log(await db.feeds.refresh(action));
  else if (!action) {
    const results = await runDue(db, true);
    console.log(results);
    if (results.some((d) => d.result === "failed")) process.exitCode = 1;
  } else if (action === "municipal") console.log(await db.refresh());
  else throw Error("Expected source name or inspect/approve ID");
} finally {
  await db.close();
}
