export default function ActionButtons({ actions, onAction, disabled }) {
  const styles = {
    Approve:
      "bg-emerald-600 hover:bg-emerald-700 ring-emerald-600/20 disabled:bg-slate-400",
    Reject:
      "bg-rose-600 hover:bg-rose-700 ring-rose-600/20 disabled:bg-slate-400",
    Reprocess:
      "bg-slate-900 hover:bg-slate-800 ring-slate-900/20 disabled:bg-slate-400"
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      {actions.map((action, idx) => (
        <button
          key={idx}
          className={[
            "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm ring-1 transition disabled:cursor-not-allowed",
            styles[action] || styles.Reprocess
          ].join(" ")}
          onClick={() => onAction?.(action)}
          disabled={disabled}
        >
          {action}
        </button>
      ))}
    </div>
  );
}