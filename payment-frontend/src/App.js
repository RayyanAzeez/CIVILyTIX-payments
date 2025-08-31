import React, { useState } from "react";
import axios from "axios";
import "./App.css";

export default function App() {
  const [message, setMessage] = useState("");
  const [fullName, setFullName] = useState("John Doe");
  const [email, setEmail] = useState("john.doe@example.com");
  const [paymentStatus, setPaymentStatus] = useState("unpaid");

  const handlePay = async () => {
    try {
      // Step 1: Create payment intent
      const { data } = await axios.post(
        "http://localhost:5000/api/payments/create-intent",
        { userId: "user_1", amount: 5000, currency: "usd" }
      );

      console.log("Payment intent:", data);

      // Step 2: Simulate payment confirmation via webhook
      await axios.post("http://localhost:5000/api/payments/webhook", {
        paymentIntentId: data.clientSecret.split("_secret")[0] // use dummy ID
      });

      // Step 3: Update profile
      const profile = await axios.get("http://localhost:5000/api/profile/user_1");
      setPaymentStatus(profile.data.paymentStatus);

      setMessage("Payment succeeded!");
    } catch (err) {
      console.error(err);
      setMessage("Payment failed.");
    }
  };


  // Helper to auto-insert "/" after MM in MM/YY input
  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/[^\d/]/g, "");
    if (value.length === 2 && !value.includes("/")) {
      value = value + "/";
    }
    setExpiry(value);
  };

  const [expiry, setExpiry] = useState("");

  return (
    <div className="container">
      <h2>Payment MVP Demo</h2>
      <div className="profile-card">
        <p><strong>Name:</strong> {fullName}</p>
        <p><strong>Email:</strong> {email}</p>
        <p><strong>Payment Status:</strong> {paymentStatus}</p>
      </div>

      <div className="payment-card">
        <h3>Make a Payment</h3>
        <input
          type="text"
          placeholder="Card Number"
          style={{ width: "337px" }}
          maxLength={19}
        />
        <div className="row">
          <input
            type="text"
            placeholder="MM/YY"
            maxLength={5}
            style={{ width: "70px" }}
            value={expiry}
            onChange={handleExpiryChange}
          />
          <input
            type="text"
            placeholder="CVC"
            maxLength={4}
            style={{ width: "50px", marginLeft: "8px" }}
          />
        </div>
        <button onClick={handlePay}>Pay $50</button>
        {message && <p className="message">{message}</p>}
      </div>
    </div>
  );
}
