export default function SectionCard({ section, formState, setFormState }) {
  const handleChange = (sectionIndex, itemIndex, value) => {
    const updated = { ...formState };
    updated[sectionIndex][itemIndex] = value;
    setFormState(updated);
  };

  const getTextareaRows = (value) => {
    const lineCount = String(value || "").split("\n").length;
    return Math.max(6, lineCount);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900">
          {section.title}
        </h3>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700">
          {section.type}
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {section.items.map((item, idx) => {
          const currentValue =
            formState?.[section._sectionIndex]?.[idx] ?? item.value;
          const readOnly = !item.editable;
          const base =
            "w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-inner outline-none focus:ring-4";
          const state = readOnly
            ? "border-slate-200 bg-slate-50 text-slate-700 focus:border-slate-200 focus:ring-slate-100"
            : "border-slate-200 focus:border-indigo-300 focus:ring-indigo-50";

          return (
            <div key={idx} className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {item.label}
              </label>

              {item.fieldType === "textarea" ? (
                <textarea
                  value={currentValue}
                  readOnly={readOnly}
                  rows={getTextareaRows(currentValue)}
                  className={`${base} ${state} min-h-28 resize-none overflow-hidden`}
                  onChange={(e) =>
                    handleChange(section._sectionIndex, idx, e.target.value)
                  }
                />
              ) : (
                <input
                  type={item.fieldType === "number" ? "number" : "text"}
                  value={currentValue}
                  readOnly={readOnly}
                  className={`${base} ${state}`}
                  onChange={(e) =>
                    handleChange(section._sectionIndex, idx, e.target.value)
                  }
                />
              )}

              {readOnly && (
                <div className="text-[11px] text-slate-500">Read-only</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}