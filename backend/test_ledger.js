import axios from 'axios';

async function run() {
  try {
    const r = await axios.post("http://localhost:6000/ledger/record-event", {
      event_type: "Grade",
      student_id: 1,
      event_data: { test: "data", reason: "debug test" }
    });
    console.log("Success:", r.data);
  } catch(e) {
    if (e.response) {
      console.error("Error Response:", e.response.data);
    } else {
      console.error("Error Message:", e.message);
    }
  }
}
run();
