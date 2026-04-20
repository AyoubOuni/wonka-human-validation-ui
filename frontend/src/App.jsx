import { useEffect, useState } from "react";
import SectionCard from "./components/SectionCard";
import ActionButtons from "./components/ActionButtons";

export default function App() {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
  const [agentDefinition, setAgentDefinition] = useState(null);
  const [uiSchema, setUiSchema] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formState, setFormState] = useState({});
  const [error, setError] = useState(null);
  const [customerEmail, setCustomerEmail] = useState("");
  const [decision, setDecision] = useState(null);
  const [showInputInfo, setShowInputInfo] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/sample-agent`)
      .then((res) => res.json())
      .then((data) => {
        setAgentDefinition(data);
        const initialEmail =
          data?.userPromptPlaceholders?.customer_mail ??
          data?.userPromptPlaceholders?.customer_email ??
          "";
        setCustomerEmail(String(initialEmail));
      });
  }, [API_BASE]);

  const generateUI = async () => {
    if (!agentDefinition) return;
    setLoading(true);
    setError(null);
    setDecision(null);

    const nextAgentDefinition = {
      ...agentDefinition,
      userPromptPlaceholders: {
        ...(agentDefinition.userPromptPlaceholders || {}),
        customer_mail: customerEmail
      }
    };

    let res;
    try {
      res = await fetch(`${API_BASE}/api/generate-ui`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ agentDefinition: nextAgentDefinition })
      });
    } catch (e) {
      setError(`Failed to reach backend at ${API_BASE}. Is it running?`);
      setLoading(false);
      return;
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setError(data?.error || data?.message || `Request failed (${res.status})`);
      setLoading(false);
      return;
    }

    if (data?.sections) {
      const sectionsWithIndex = data.sections.map((section, index) => ({
        ...section,
        _sectionIndex: index
      }));

      setUiSchema({
        ...data,
        sections: sectionsWithIndex
      });

      const initialState = {};
      sectionsWithIndex.forEach((section, sIdx) => {
        initialState[sIdx] = {};
        section.items.forEach((item, iIdx) => {
          initialState[sIdx][iIdx] = item.value;
        });
      });
      setFormState(initialState);
    }

    setLoading(false);
  };

  const visibleSections = uiSchema?.sections
    ? uiSchema.sections.filter((s) => {
        if (showInputInfo) return true;
        return s.type === "tools" || s.type === "output";
      })
    : [];

  const handleValidation = (action) => {
    if (action === "Reprocess") {
      generateUI();
      return;
    }
    setDecision(action);
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          <header className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  Wonka AI — Human Validation
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Paste a customer email and generate a validation UI (actions +
                  editable suggested reply).
                </p>
              </div>

              <div className="hidden items-center gap-2 sm:flex">
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                  Generator: Anthropic
                </span>
              </div>
            </div>
          </header>

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Customer email
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Keep it short; the generator will propose actions and a reply.
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                    checked={showInputInfo}
                    onChange={(e) => setShowInputInfo(e.target.checked)}
                  />
                  Show input info
                </label>
              </div>
            </div>

            <div className="px-5 py-4 sm:px-6">
              <textarea
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Paste the customer email here…"
                className="min-h-32 w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-inner outline-none ring-0 placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50"
              />

              <div className="mt-4 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                <div className="text-xs text-slate-500">
                  The generated UI is deterministic in layout and validates edits
                  client-side.
                </div>

                <button
                  onClick={generateUI}
                  disabled={loading || !agentDefinition}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm ring-1 ring-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  {loading ? "Generating…" : "Generate Validation UI"}
                </button>
              </div>

              {error && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  <span className="font-semibold">Error:</span> {error}
                </div>
              )}
            </div>
          </section>

          {uiSchema && (
            <section className="flex flex-col gap-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Generated
                  </div>
                  <h2 className="mt-1 text-xl font-semibold text-slate-900">
                    {uiSchema.title}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {visibleSections.map((section, idx) => (
                  <SectionCard
                    key={idx}
                    section={section}
                    formState={formState}
                    setFormState={setFormState}
                  />
                ))}
              </div>

              <div className="flex flex-col gap-3">
                <ActionButtons
                  actions={uiSchema.actions}
                  onAction={handleValidation}
                  disabled={loading}
                />

                {decision && (
                  <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
                    Decision recorded:{" "}
                    <span className="font-semibold">{decision}</span>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}