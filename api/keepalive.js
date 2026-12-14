// Daily keep-alive (see "crons" in vercel.json).
// Supabase pauses free projects after about a week with no activity. This makes
// one tiny read from the database each day so the handbook never gets paused.
// It uses the public (publishable) key, which can only read what the access
// rules allow (nothing, for a visitor who isn't signed in).
const SUPABASE_URL = 'https://arkvawlxevnwarpfstfx.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_c0Juxd4wtYE7eHdMz2M0mA_eX22XlFj';

module.exports = async (req, res) => {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/settings?select=id&limit=1`, {
      headers: { apikey: PUBLISHABLE_KEY },
    });
    // A visitor who isn't signed in may read nothing, so the database answers
    // "not allowed" (401/403). That answer still means it is awake; only a
    // missing or failing server (5xx, or no answer at all) counts as a problem.
    const awake = r.status < 500;
    res.status(awake ? 200 : 502).json({ ok: awake, status: r.status, at: new Date().toISOString() });
  } catch (err) {
    res.status(502).json({ ok: false, error: String(err && err.message || err) });
  }
};
