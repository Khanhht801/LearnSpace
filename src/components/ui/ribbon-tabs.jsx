import { useId, useRef, useState } from 'react';
import './ribbon-tabs.css';

export default function RibbonTabs({ items, label }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const buttons = useRef([]);

  function move(event, index) {
    const last = items.length - 1;
    const next = { ArrowDown: (index + 1) % items.length, ArrowUp: (index + last) % items.length, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  }

  if (!items.length) return null;
  return <div className="ribbon-tabs">
    <div className="ribbon-tabs-list" role="tablist" aria-label={label} aria-orientation="vertical">
      {items.map((item, index) => <button
        key={item.id}
        ref={(node) => { buttons.current[index] = node; }}
        className="ribbon-tab"
        type="button"
        role="tab"
        id={`${id}-tab-${item.id}`}
        aria-controls={`${id}-panel-${item.id}`}
        aria-selected={active === index}
        tabIndex={active === index ? 0 : -1}
        onClick={() => setActive(index)}
        onKeyDown={(event) => move(event, index)}
      ><span className="ribbon-tab-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span className="ribbon-tab-title">{item.title}</span></button>)}
    </div>
    <div className="ribbon-tabs-content">
      {items.map((item, index) => <div key={item.id} id={`${id}-panel-${item.id}`} role="tabpanel" aria-labelledby={`${id}-tab-${item.id}`} tabIndex={0} hidden={active !== index} className="ribbon-tab-panel">
        <p className="ribbon-panel-label">GIẢI ĐÁP CÙNG LEARNSPACE</p>
        <h3>{item.title}</h3>
        <div className="ribbon-panel-answer">{item.content}</div>
        <img src="/mascot-library.png" alt="" width="1254" height="1254" loading="lazy" />
      </div>)}
    </div>
  </div>;
}
