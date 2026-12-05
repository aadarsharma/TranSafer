# Working of the Dummy Endpoints

For local development you can also approve or decline pending deposits inside the app: set `ENABLE_BANK_SIMULATOR=true` in `apps/user-app/.env`. In production builds the buttons appear only with `DEMO_MODE=true`, intended for play-money demos.

### 1. Adding Money
![Adding 100](./bank-webhook-images/5.png)
- **Select Bank and Amount:** Choose the bank from which you want to add money and specify the amount you wish to add.
- **Initiate Transaction:** Click on the "Add Money" button to initiate the transaction. This will redirect you to the bank's authorization page.

### 2. Bank's Authorisation Page
![HDFC Bank](./bank-webhook-images/6.png)
- **Dummy Bank's Authorization Page:** This is a screenshot of where the user gets redirected when clicking on "Add Money" if the selected bank is "HDFC Bank".

### 3. Money Not Added to Wallet Yet
![Did not get added 100 to wallet on user_app](./bank-webhook-images/7.png)
- **Money Did Not Get Added to Wallet on User-Side Yet** Rs. 100 did not get added to the wallet because the request hasn't been fetched by the bank server.

### 4. Prisma
![Prisma](./bank-webhook-images/8.png)
- **Database State:** The database still shows the status as "processing Rs. 100". The amount is stored multiplied by a value to avoid inconsistencies in data.

### 5. Postman
![Authorising the request](./bank-webhook-images/10.png)
- **Authorize Request:** Send a `POST` to `http://localhost:3003/hdfcWebhook` with an `x-webhook-secret` header matching `HDFC_WEBHOOK_SECRET`. The user_identifier, token and amount (rupees x 100) must match a transaction that is still processing.

```bash
curl -X POST http://localhost:3003/hdfcWebhook \
  -H "Content-Type: application/json" \
  -H "x-webhook-secret: <your secret>" \
  -d '{"token": "<token>", "user_identifier": 1, "amount": 10000}'
```
- **Transaction Confirmation:** After authorizing the request, you will receive a "captured" message, indicating that the transaction has been successfully processed.

### 6. Transaction Confirmation
![Success 100](./bank-webhook-images/11.png)
- **Success:** As the transaction confiramtion happens the database updates the status as "Success".

### 7. Money added to wallet
![Money added to the wallet](./bank-webhook-images/12.png)
- **Check Wallet Balance:** You can now check your wallet balance to confirm that the money has been added successfully.
- **View Transaction History:** The transaction will also be recorded in your transaction history, allowing you to track your financial activities.
