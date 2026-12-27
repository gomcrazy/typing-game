import { useEffect, useRef } from "react";

const TOP_UNIT    = "DAN-9paF98GAibj5VK7Z";
const BOTTOM_UNIT = "DAN-bW6ZFbcTrWYXcZuz";

export default function AdBanner({ position }: { position: "top" | "bottom" }) {
  const ref = useRef<HTMLDivElement>(null);
  const unit = position === "top" ? TOP_UNIT : BOTTOM_UNIT;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    const ins = document.createElement("ins");
    ins.className = "kakao_ad_area";
    ins.style.display = "none";
    ins.setAttribute("data-ad-unit", unit);
    ins.setAttribute("data-ad-width", "320");
    ins.setAttribute("data-ad-height", "50");
    el.appendChild(ins);
    const script = document.createElement("script");
    script.src = "//t1.daumcdn.net/kas/static/ba.min.js";
    script.async = true;
    el.appendChild(script);
    return () => { el.innerHTML = ""; };
  }, [unit]);

  return (
    <div className={`g-ad-banner g-ad-${position}`}>
      <span className="g-ad-label">AD</span>
      <div ref={ref} />
    </div>
  );
}
