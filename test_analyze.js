const fs = require("fs");
const axios = require("axios");
const FormData = require("form-data");

async function run() {
  try {
    const form = new FormData();
    form.append("file", fs.createReadStream("../deepshield-ui/package.json"));
    
    const res = await axios.post("http://localhost:8000/analyze", form, {
      headers: form.getHeaders(),
    });
    
    console.log("Response Keys:", Object.keys(res.data));
    console.log("Raw heatmap:", res.data.heatmap);
  } catch(e) {
    console.error(e.message);
    if(e.response) {
      console.error(e.response.data);
    }
  }
}

run();
