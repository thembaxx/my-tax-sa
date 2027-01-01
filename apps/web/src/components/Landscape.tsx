import { useId } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

// Layered silhouettes inspired by each province. The art encodes no amounts.
const scenes = [
  ["#ffc581", "#ed6a57", "M0 91L60 75L99 80L112 113H122L126 84L183 65L202 95L255 82L300 82V160H0Z"],
  [
    "#ffda85",
    "#ef7640",
    "M0 104Q57 90 98 93L125 71L131 48L183 43L206 52L212 73L263 95L300 99V160H0Z",
  ],
  [
    "#f9aaca",
    "#9754ef",
    "M0 95H33V78H62V98H71V48H92V74H116V55H128V42H156V100H174V68H188V49H210V77H236V69H258V98H300V160H0Z",
  ],
  ["#ffd083", "#ff627c", "M0 106H39Q146 3 253 106H300V160H0Z M55 106Q146 22 237 106Z"],
  ["#f6e67e", "#48b88b", "M0 105Q70 90 119 106T300 92V160H0Z"],
  [
    "#9fe7ec",
    "#548edc",
    "M0 91L48 66L82 81L100 117L127 120L160 60L178 45L192 51L215 86L240 60L263 55L300 95V160H0Z",
  ],
  ["#ffc790", "#d65866", "M0 99L50 62L105 79L167 52L236 85L260 73L300 88V160H0Z"],
  ["#ffae86", "#b261bc", "M0 115Q66 80 152 102Q233 118 300 88V160H0Z"],
  [
    "#9be6ff",
    "#436ae0",
    "M0 108L51 66L75 86L102 69L116 40L201 40L213 67L240 86L256 69L300 113V160H0Z",
  ],
];
export function Landscape({ province }: { province: number }) {
  const [sun, sky, shape] = scenes[province];
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [14, -16]);
  const [x, y] = province === 8 ? [248, 50] : [84, 49];
  return (
    <span ref={ref} style={{ width: "100%" }}>
      <svg className="landscape" viewBox="0 0 300 160" aria-hidden="true">
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor={sky} />
            <stop offset="1" stopColor={sun} />
          </linearGradient>
        </defs>
        <path fill={"url(#" + id + ")"} d="M0 0H300V160H0Z" />
        <motion.g style={{ y: reduce ? 0 : drift }}>
          <circle cx={x} cy={y} r="40" fill={sun} opacity=".21" />
          <circle cx={x} cy={y} r="29" fill={sun} />
        </motion.g>
        <path d="M0 80L48 56L115 91L214 55L300 81V160H0Z" fill={sky} opacity=".47" />
        <g fill="#191634" fillRule="evenodd" opacity=".83">
          <path d={shape} />
          {province === 0 && <ellipse cx="154" cy="99" rx="14" ry="11" fill={sky} />}
          {province === 2 && <path d="M221 96V42H216V35H221L223 9L225 35H230V42H225V96Z" />}
          {province === 3 && <path d="M43 106L57 81H236L250 106Z" />}
          {province === 4 && (
            <path d="M143 112Q162 65 121 57L92 44L133 53L117 25L151 56L154 22L162 57L188 27L172 57L215 40Q150 74 180 114Z" />
          )}
          {province === 6 && <path d="M88 117L85 71Q43 74 33 63Q77 37 129 60L94 70L91 117Z" />}
          {province === 7 &&
            [70, 154, 242].map((n, i) => (
              <path
                key={n}
                transform={"translate(" + n + " " + (i === 1 ? 59 : 79) + ")"}
                d="M-31 -13Q-26 15 -2 17L-9 43H10L3 16Q24 14 31 -13L2 -2L0 -27L-3 -2Z"
              />
            ))}
        </g>
        <path fill={sky} d="M0 113Q50 92 128 115T300 98V160H0Z" />
        <path fill="#11112b" opacity=".55" d="M0 119Q55 146 159 117T300 125V160H0Z" />
        <path fill="#15142b" d="M0 131Q58 118 147 138T300 122V160H0Z" />
      </svg>
    </span>
  );
}
