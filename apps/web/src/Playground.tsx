import { useState } from "react";
import { budget, money } from "../../../packages/finance";
import { Viewer } from "./Viewer";
import { Button } from "./button";
export function Playground() {
  const [angle, setAngle] = useState(-0.61),
    [selected, pick] = useState(0),
    [style, change] = useState(0);
  return (
    <>
      <div className="seg">
        {["Porcelain", "Precision", "Playful"].map((x, i) => (
          <button key={i} aria-pressed={style === i} onClick={() => change(i)}>
            {x}
          </button>
        ))}
      </div>
      <div className="split">
        <div
          style={{
            filter: ["none", "saturate(.6) contrast(1.14)", "saturate(1.4) brightness(1.07)"][
              style
            ],
          }}
        >
          <Viewer angle={angle} setAngle={setAngle} selected={selected} pick={pick} />
        </div>
        <div>
          <h2>{budget()[selected].name}</h2>
          <strong className="number">{money(budget()[selected].fraction * 100)}</strong>
          <div className="ctas">
            <Button onClick={() => pick((selected + 1) % 10)}>Next layer</Button>
            <Button variant="outline" onClick={() => setAngle(-0.61)}>
              Reset angle
            </Button>
          </div>
          <div className="chips">
            {budget().map((d, i) => (
              <button
                style={{ background: d.color, width: 40, height: 40 }}
                aria-label={d.name}
                key={i}
                onClick={() => pick(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
