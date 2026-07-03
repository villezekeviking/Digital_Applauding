// Digital Applauding - Express server + JSON API
require("dotenv").config();
const path = require("path");
const express = require("express");
const { sql, getPool } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// List all events
app.get("/api/events", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .query("SELECT EventId, Name FROM dbo.Events ORDER BY Name");
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load events" });
  }
});

// List sessions for one event
app.get("/api/events/:eventId/sessions", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("eventId", sql.Int, parseInt(req.params.eventId, 10))
      .query(
        "SELECT SessionId, Name FROM dbo.Sessions WHERE EventId = @eventId ORDER BY Name"
      );
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load sessions" });
  }
});

// Record one applause
app.post("/api/applause", async (req, res) => {
  const { sessionId, value } = req.body;
  const allowed = [-5, -1, 1, 5];
  if (!Number.isInteger(sessionId) || !allowed.includes(value)) {
    return res.status(400).json({ error: "Invalid sessionId or value" });
  }
  try {
    const pool = await getPool();
    await pool
      .request()
      .input("sessionId", sql.Int, sessionId)
      .input("value", sql.Int, value)
      .query(
        "INSERT INTO dbo.Applause (SessionId, Value, CreatedAt) VALUES (@sessionId, @value, SYSUTCDATETIME())"
      );
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save applause" });
  }
});

// Summary + timeline for a session (for tracking feedback during the session)
app.get("/api/sessions/:sessionId/results", async (req, res) => {
  try {
    const sessionId = parseInt(req.params.sessionId, 10);
    const pool = await getPool();

    const summary = await pool
      .request()
      .input("sessionId", sql.Int, sessionId)
      .query(
        "SELECT COUNT(*) AS TotalClaps, ISNULL(SUM(Value), 0) AS NetScore FROM dbo.Applause WHERE SessionId = @sessionId"
      );

    // Per-minute timeline so you can see mood change over time
    const timeline = await pool
      .request()
      .input("sessionId", sql.Int, sessionId)
      .query(
        "SELECT DATEADD(MINUTE, DATEDIFF(MINUTE, 0, CreatedAt), 0) AS Minute, " +
          "SUM(Value) AS NetScore, COUNT(*) AS Claps " +
          "FROM dbo.Applause WHERE SessionId = @sessionId " +
          "GROUP BY DATEADD(MINUTE, DATEDIFF(MINUTE, 0, CreatedAt), 0) " +
          "ORDER BY Minute"
      );

    res.json({
      summary: summary.recordset[0],
      timeline: timeline.recordset,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load results" });
  }
});

app.listen(PORT, () => {
  console.log("Digital Applauding running on port " + PORT);
});
