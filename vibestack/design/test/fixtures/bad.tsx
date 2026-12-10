const outside = { border: "1px solid #fff", title: "Order #1042" }
export const Bad = () => (
  <div className="bg-red-500" style={outside}>
    <p className="text-[#fff]">a</p>
    <p style={{ color: "#fff" }}>b</p>
    {/* eslint-disable-next-line design-system/no-literal-colors */}
    <p style={{ color: "#000" }}>c</p>
    <p className="bg-white">d</p>
    <p className="text-black">e</p>
    <p className="bg-red-500!">f</p>
    <p className="!bg-red-500">g</p>
    <p className="bg-[red]">h</p>
    <p className="text-[color:rebeccapurple]">i</p>
    <p className="shadow-xl">j</p>
    <p className="shadow-2xl">k</p>
    <p className="rounded-2xl">l</p>
    <p className="font-serif">m</p>
    <p style={{ color: "red" }}>n</p>
    <p style={{ background: "color-mix(in oklch, var(--primary), var(--card))" }}>o</p>
    <p className="[box-shadow:0_0_0_4px_var(--primary)]">d</p>
    <p className="drop-shadow-[0_8px_18px_var(--primary)]">e</p>
    <p className="shadow-(--brand-shadow)">f</p>
    <p className="inset-shadow-(--brand-shadow)">f2</p>
    <p className="inset-shadow-[0_1px_2px_var(--primary)]">f3</p>
    <p className="rounded-(--brand-radius)">g</p>
    <p className="drop-shadow-(--brand-shadow)">h</p>
    <p className="font-['Arial']">i</p>
  </div>
)
