const express = require("express");
const router = express.Router();
const db = require("../config/db");
const auth = require("../middleware/auth"); // ✅ import

console.log("🔥 Jobs route loaded");

// ✅ GET jobs from DB
router.get("/", (req, res) => {
  const sql = "SELECT * FROM jobs";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Error fetching jobs");
    }
    res.json(result);
  });
});

// ✅ APPLY JOB (JWT + duplicate check)
router.post("/apply", auth, (req, res) => {
  const user_email = req.user.email; // 🔥 token nundi vastundi
  const { job_id } = req.body;

  const checkSql = "SELECT * FROM applications WHERE user_email = ? AND job_id = ?";

  db.query(checkSql, [user_email, job_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Error checking application");
    }

    if (result.length > 0) {
      return res.send("Already applied");
    }

    const insertSql = "INSERT INTO applications (user_email, job_id) VALUES (?, ?)";

    db.query(insertSql, [user_email, job_id], (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).send("Error applying job");
      }
      res.send("Job applied successfully");
    });
  });
});

// ✅ GET APPLIED JOBS (JWT)
router.get("/applied", auth, (req, res) => {
  const email = req.user.email;

  const sql = `
    SELECT applications.id, jobs.title, jobs.company, jobs.location
    FROM applications
    JOIN jobs ON applications.job_id = jobs.id
    WHERE applications.user_email = ?
  `;

  db.query(sql, [email], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});

// ✅ ADD JOB (Admin)
router.post("/add", auth, (req, res) => {
  console.log("🔥 ADD API HIT");
  if (req.user.email !== "admin@gmail.com") {
    return res.status(403).send("Access denied ❌");
  }

  const { title, company, location } = req.body;

  const sql = "INSERT INTO jobs (title, company, location) VALUES (?, ?, ?)";

  db.query(sql, [title, company, location], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Error adding job");
    }

    res.send("Job added successfully ✅");
  });
});

module.exports = router;

