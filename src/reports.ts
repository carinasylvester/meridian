import { disclosure, Site, fields } from "./data";
import { features } from "./Atlas";
export type Section = { title: string; rows: string[][]; map?: string };
export function property(s: Site): Section {
  return { title: s.name + " / " + s.type, rows: Object.entries(fields(s)) };
}
export function comparison(list: Site[]): Section {
  return {
    title: "Site comparison",
    rows: [
      ["Metric", ...list.map((s) => s.name)],
      ...Object.keys(fields(list[0])).map((k, i) => [
        k,
        ...list.map((s) => Object.values(fields(s))[i]),
      ]),
    ],
  };
}
export function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function diagram(mode: string) {
  const wide = mode === "Regional connections",
    z = wide ? 6 : 19;
  const x = (n: number) => 330 + n * z,
    y = (n: number) => 180 + n * z;
  const marks = features.filter((f) =>
    wide ? f[1] === "Metro" || !f[2] : f[1] !== "Metro",
  );
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="660" height="360" viewBox="0 0 660 360" role="img" aria-label="' +
    mode +
    ' schematic"><rect width="660" height="360" fill="#e4e6db"/><path d="M0 180H660M' +
    x(-2) +
    " 0V360M" +
    x(-2) +
    " 180L" +
    x(14) +
    " " +
    y(18) +
    "M" +
    x(-2) +
    " " +
    y(12) +
    "H" +
    x(-20) +
    '" stroke="#b96537" stroke-width="3"/><path d="M0 ' +
    y(2) +
    'H660" stroke="#0b2232" stroke-width="3" stroke-dasharray="5 4"/>' +
    marks
      .map(
        ([n, , a, b]) =>
          '<circle cx="' +
          x(a) +
          '" cy="' +
          y(b) +
          '" r="5" fill="#0b2232"/><text x="' +
          (x(a) + 8) +
          '" y="' +
          (y(b) - 6) +
          '" font-size="12" font-family="Arial">' +
          n +
          "</text>",
      )
      .join("") +
    "</svg>"
  );
}
const note =
  "Illustrative data only. No actual listings, financial guidance or offers. Distances are straight-line miles.";
const clean = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export async function report(title: string, sections: Section[], html = false) {
  if (html)
    return download(
      "Meridian.html",
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width"><title>MERIDIAN</title><style>body{margin:6%;font:16px/1.5 system-ui;color:#102d40}h1{font-size:42px}h2{color:#994124}table,svg{width:100%;height:auto}th,td{text-align:left;padding:9px;border-bottom:1px solid #ccc}section{overflow:auto;break-inside:avoid}</style><main><b>M E R I D I A N &nbsp; / &nbsp; REDSTONE</b><h1>' +
        clean(title) +
        "</h1><p>" +
        note +
        "</p>" +
        sections
          .map(
            (s) =>
              "<section><h2>" +
              clean(s.title) +
              "</h2>" +
              (s.map ? diagram(s.map) : "") +
              "<table>" +
              s.rows
                .map(
                  (r, i) =>
                    "<tr>" +
                    r
                      .map((v, j) => {
                        const tag = !j || (!i && r.length > 2) ? "th" : "td";
                        return "<" + tag + ">" + clean(v) + "</" + tag + ">";
                      })
                      .join("") +
                    "</tr>",
                )
                .join("") +
              "</table></section>",
          )
          .join("") +
        "</main><footer>" +
        disclosure +
        "</footer></html>",
      "text/html",
    );
  const { jsPDF } = await import("jspdf"),
    pdf = new jsPDF({ unit: "pt", format: "a4" });
  let y = 0,
    page = 0;
  function header() {
    if (page++) pdf.addPage();
    pdf
      .setFillColor("#0b2232")
      .rect(0, 0, 596, 96, "F")
      .setFillColor("#c78453")
      .rect(0, 96, 596, 3, "F")
      .setTextColor("#ffffff")
      .setFont("helvetica", "bold")
      .setFontSize(10)
      .text("M E R I D I A N     /     REDSTONE, NORTH TEXAS", 36, 32);
    pdf
      .setFont("times", "italic")
      .setFontSize(title.length > 32 ? 18 : 23)
      .text(title, 36, 70, { maxWidth: 520 });
    pdf
      .setFont("helvetica", "normal")
      .setFontSize(8)
      .setTextColor("#344e57")
      .text(note, 36, 794)
      .text(disclosure, 36, 809)
      .text(String(page), 550, 809);
    y = 127;
  }
  header();
  for (const s of sections) {
    if (y + Math.min(645, 54 + s.rows.length * 27 + (s.map ? 288 : 0)) > 770)
      header();
    pdf
      .setFont("helvetica", "bold")
      .setTextColor("#98431e")
      .setFontSize(14)
      .text(s.title, 36, y, { maxWidth: 520 });
    y += 30;
    if (s.map) {
      const img = new Image();
      img.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(diagram(s.map));
      await img.decode();
      const c = document.createElement("canvas");
      c.width = 1320;
      c.height = 720;
      c.getContext("2d")!.drawImage(img, 0, 0, 1320, 720);
      pdf.addImage(c, "PNG", 36, y, 520, 284);
      y += 300;
    }
    for (const r of s.rows) {
      const w = 524 / r.length;
      pdf.setFont("helvetica", "normal").setFontSize(10);
      const lines = r.map((v) =>
        pdf.splitTextToSize(
          v.replaceAll("’", "'").replaceAll("–", "-"),
          w - 10,
        ),
      );
      const h = Math.max(...lines.map((l) => l.length)) * 13 + 13;
      if (y + h > 766) {
        header();
        pdf.setFontSize(10);
      }
      pdf
        .setDrawColor("#c4cec8")
        .line(36, y - 14, 560, y - 14)
        .setTextColor("#0b2232");
      lines.forEach((l, i) => pdf.text(l, 36 + w * i, y));
      y += h;
    }
    y += 22;
  }
  pdf.save("Meridian.pdf");
}
