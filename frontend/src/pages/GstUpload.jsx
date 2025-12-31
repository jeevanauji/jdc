import React, { useState } from 'react';
import axios from 'axios';

const GstUpload = () => {
    const [status, setStatus] = useState("Idle");
    const [result, setResult] = useState(null);

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('gst_file', file);

        setStatus("Scanning");

        try {
            const response = await axios.post('http://localhost:5000/verify-gst', formData);
            console.log(response);
            setResult(response.data);
            setStatus(response.data.verified ? "Success" : "Failed");
        } catch (error) {
            setStatus("Error");
        }
    };

    return (
        <div className="card">
            <h3>GST AI Verifier</h3>
            <input type="file" onChange={handleUpload} />
            
            {status === "Scanning" && <div className="loader">AI is comparing with a1.pdf...</div>}
            
            {result && (
                <div className={result.verified ? "verified" : "rejected"} >
                    {result.verified ? "Match Found!" : "Invalid Format"} ({result.score}%)
                </div>
            )}
        </div>
    );
};

export default GstUpload