export function normalizeSchema(maybeSchema) {
  const schema =
    typeof maybeSchema === "object" && maybeSchema ? maybeSchema : {};

  const title =
    typeof schema.title === "string" && schema.title.trim()
      ? schema.title
      : "Human validation";

  const actions = Array.isArray(schema.actions)
    ? schema.actions.filter((a) => typeof a === "string" && a.trim())
    : [];

  const allowedTypes = new Set(["info", "tools", "output"]);
  const allowedFieldTypes = new Set(["text", "textarea", "number"]);

  const sections = Array.isArray(schema.sections) ? schema.sections : [];

  return {
    title,
    actions: actions.length ? actions : ["Approve", "Reject", "Reprocess"],
    sections: sections
      .filter((s) => typeof s === "object" && s)
      .map((s) => {
        const type = allowedTypes.has(s.type) ? s.type : "info";
        const sectionTitle =
          typeof s.title === "string" && s.title.trim()
            ? s.title
            : type === "tools"
              ? "Actions performed by the assistant"
              : type === "output"
                ? "Suggested Reply"
                : "Input Information";

        const items = Array.isArray(s.items) ? s.items : [];

        return {
          type,
          title: sectionTitle,
          items: items
            .filter((i) => typeof i === "object" && i)
            .map((i) => ({
              label: typeof i.label === "string" ? i.label : "Field",
              fieldType: allowedFieldTypes.has(i.fieldType) ? i.fieldType : "text",
              value:
                typeof i.value === "number" || typeof i.value === "string"
                  ? i.value
                  : typeof i.value === "boolean"
                    ? String(i.value)
                    : "",
              editable: Boolean(i.editable),
            })),
        };
      }),
  };
}

