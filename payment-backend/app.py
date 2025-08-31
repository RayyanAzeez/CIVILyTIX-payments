from flask import Flask, request, jsonify
from flask_cors import CORS
import uuid
from datetime import datetime

app = Flask(__name__)
CORS(app)

# In-memory "database"
users = {
    "user_1": {
        "_id": "user_1",
        "fullName": "John Doe",
        "email": "john.doe@example.com",
        "paymentStatus": "unpaid",
        "paymentGatewayCustomerId": "cus_ABC123XYZ456",
        "createdAt": datetime.utcnow().isoformat()
    }
}

orders = {}  # orderId -> order object

# Create Payment Intent
@app.route('/api/payments/create-intent', methods=['POST'])
def create_payment_intent():
    data = request.json
    user_id = data.get("userId")
    amount = data.get("amount")
    currency = data.get("currency", "usd")

    if user_id not in users:
        return jsonify({"error": "User not found"}), 404

    order_id = str(uuid.uuid4())
    orders[order_id] = {
        "_id": order_id,
        "userId": user_id,
        "amount": amount / 100,
        "currency": currency,
        "status": "pending",
        "paymentIntentId": f"pi_{uuid.uuid4().hex[:8]}",
        "createdAt": datetime.utcnow().isoformat()
    }

    # Simulate Stripe client secret
    client_secret = f"pi_{uuid.uuid4().hex}_secret_dummy"

    print(f"Created dummy payment intent for user {user_id}, order {order_id}")

    return jsonify({
        "clientSecret": client_secret,
        "orderId": order_id
    })

# Webhook simulation (frontend can hit this after "payment")
@app.route('/api/payments/webhook', methods=['POST'])
def stripe_webhook():
    data = request.json
    payment_intent_id = data.get("paymentIntentId")
    
    # Find the order
    order = next((o for o in orders.values() if o["paymentIntentId"] == payment_intent_id), None)
    if not order:
        return jsonify({"error": "Order not found"}), 404

    # Update order status
    order["status"] = "succeeded"

    # Update user payment status
    users[order["userId"]]["paymentStatus"] = "paid_lifetime"

    print(f"Webhook processed for order {order['_id']}")
    return jsonify({"status": "ok"})

# Profile endpoint
@app.route('/api/profile/<user_id>', methods=['GET'])
def get_profile(user_id):
    user = users.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user)

if __name__ == '__main__':
    app.run(port=5000)
