// Contact form -> GoHighLevel (Mark's CCSG sub-account).
// Upserts the contact with the "website form" tag (that tag starts the
// "CCSG Website Contact Form" workflow) and adds the form answers as a note.
// The token lives only in the Vercel env var GHL_PRIVATE_TOKEN.
const GHL = "https://services.leadconnectorhq.com";
const LOCATION_ID = process.env.GHL_LOCATION_ID || "shBKhGKolaOn3Gpkofj2";
const TAG = "website form";

function clean(v, max) {
  return String(v == null ? "" : v).trim().slice(0, max || 500);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }
  const token = process.env.GHL_PRIVATE_TOKEN;
  if (!token) return res.status(500).json({ ok: false, error: "not_configured" });

  let b = req.body || {};
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }

  // Honeypot: bots fill the hidden "company" field. Pretend success.
  if (clean(b.company)) return res.status(200).json({ ok: true });

  const name = clean(b.name, 120);
  const email = clean(b.email, 200).toLowerCase();
  const phone = clean(b.phone, 40);
  const role = clean(b.role, 60);
  const service = clean(b.service, 120);
  const message = clean(b.message, 5000);
  if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: "missing_fields" });
  }
  const parts = name.split(/\s+/);
  const headers = {
    Authorization: "Bearer " + token,
    Version: "2021-07-28",
    "Content-Type": "application/json",
    Accept: "application/json"
  };

  const contact = {
    locationId: LOCATION_ID,
    name: name,
    firstName: parts[0],
    lastName: parts.slice(1).join(" ") || undefined,
    email: email,
    phone: phone || undefined,
    source: "ccsgfl.com contact form",
    tags: [TAG]
  };

  try {
    const r = await fetch(GHL + "/contacts/upsert", {
      method: "POST", headers: headers, body: JSON.stringify(contact)
    });
    const data = await r.json().catch(function () { return {}; });
    if (!r.ok) {
      console.error("GHL upsert failed", r.status, JSON.stringify(data).slice(0, 500));
      return res.status(502).json({ ok: false, error: "crm_error" });
    }
    const id = data.contact && data.contact.id;
    console.log("GHL upsert ok", r.status, id, data.new === true ? "new" : "existing");

    // Upsert can skip tags on an existing contact, so add the tag explicitly.
    if (id) {
      const t = await fetch(GHL + "/contacts/" + id + "/tags", {
        method: "POST", headers: headers, body: JSON.stringify({ tags: [TAG] })
      });
      if (!t.ok) console.error("GHL tag failed", t.status);

      const body =
        "Website contact form (ccsgfl.com)\n" +
        "I am a: " + (role || "-") + "\n" +
        "Service needed: " + (service || "-") + "\n\n" +
        "Project details:\n" + message;
      const n = await fetch(GHL + "/contacts/" + id + "/notes", {
        method: "POST", headers: headers, body: JSON.stringify({ body: body })
      });
      if (!n.ok) console.error("GHL note failed", n.status);
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("GHL request error", err && err.message);
    return res.status(502).json({ ok: false, error: "crm_error" });
  }
};
