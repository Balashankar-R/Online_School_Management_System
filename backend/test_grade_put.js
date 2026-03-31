import axios from 'axios';

async function run() {
  try {
    console.log("1. login as staff");
    const resAuth = await axios.post("http://localhost:4000/auth/login", {
      email: "staff@school.com",
      password: "staff123"
    });
    const token = resAuth.data.token;
    console.log("Logged in:", token.slice(0, 20) + "...");

    console.log("2. Add a grade");
    const resGrade = await axios.post("http://localhost:4000/grades", {
      student_id: 1,
      assignment_id: 1,
      marks_obtained: 95.5,
      reason: "Test adding a grade by staff"
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Grade added ID:", resGrade.data.id);

    // Wait a bit just in case
    await new Promise(r => setTimeout(r, 1000));

    console.log("3. fetch ledger as admin or staff");
    const resLedger = await axios.get("http://localhost:4000/ledger/explorer", {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log("Ledger has entries:", resLedger.data?.entries?.length);
    const lastEntry = resLedger.data.entries[resLedger.data.entries.length - 1];
    console.log("Last Entry reason:", JSON.parse(lastEntry.event_data).reason);

  } catch(e) {
    if (e.response) {
      console.error("Error Response at some step:", e.response.status, e.response.data);
    } else {
      console.error("Error Message at some step:", e.message);
    }
  }
}
run();
