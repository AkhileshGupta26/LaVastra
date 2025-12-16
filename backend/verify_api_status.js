import axios from "axios";

const checkStatus = async () => {
    try {
        console.log("Checking Backend Status...");
        const res = await axios.get("http://localhost:5000/api/designs");
        console.log("✅ Backend Active. Designs found:", res.data.length);
    } catch (err) {
        console.error("❌ Backend Access Failed:", err.message);
        if (err.response) {
            console.error("Status:", err.response.status);
            console.error("Data:", err.response.data);
        }
    }
};

checkStatus();
