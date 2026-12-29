# Whiteout

Whiteout is a small snowboard store. You can browse products, fill a cart and place an order.

## What it does

- Shows all products, with search by name and filters by category, price and stock
- Adds and removes cart items and changes their quantities
- Shows a subtotal for each cart item and the total
- Creates an order from the cart
- Never sells more than the stock
- Gives every order a status: pending, paid or cancelled
- Returns the items to stock when an order is cancelled

## Tech stack

TypeScript, React, React Router, Vite, Express 5, PostgreSQL with plain SQL, Vitest and Supertest.

## Setup

You need Node.js 22.22 or newer and PostgreSQL 15 or newer. Tested on Linux with Node.js 24 and PostgreSQL 16.

1. Clone the repository:

   ```bash
   git clone https://github.com/levani-b/mini-checkout.git
   cd mini-checkout
   ```

2. Create the two databases:

   ```bash
   createdb mini_checkout
   createdb mini_checkout_test
   ```

   If PostgreSQL says "role does not exist", create a PostgreSQL user first. On Linux: `sudo -u postgres createuser --createdb --pwprompt $USER`

3. Copy the example settings:

   ```bash
   cp server/.env.example server/.env
   ```

   Open `server/.env` and replace `postgres:postgres` in both URLs with your PostgreSQL username and password. If the password contains `#`, `/`, `?` or `%`, write `%23`, `%2F`, `%3F` or `%25` instead.

4. Install the packages:

   ```bash
   npm install
   ```

5. Create the tables and sample products:

   ```bash
   npm run db:reset
   ```


## Run locally

```bash
npm run build
npm start
```

Open http://localhost:3000.

For development, run `npm run dev` and open http://localhost:5173.

## How to test

### Automated tests

```bash
npm test
```

The tests cover the products API, creating orders, wrong input, order statuses, stock and orders sent at the same time. They use the `mini_checkout_test` database, so they never touch the store data.

### API

| Method | URL                      | What it does                                 |
| ------ | ------------------------ | -------------------------------------------- |
| GET    | `/api/products`          | Returns all products                         |
| GET    | `/api/products/:id`      | Returns one product                          |
| POST   | `/api/orders`            | Creates an order                             |
| GET    | `/api/orders/:id`        | Returns one order                            |
| PATCH  | `/api/orders/:id/status` | Changes a pending order to paid or cancelled |

Run `npm run db:reset` first, so the ids match. It deletes all orders and resets the products. Then start the app and run these commands one by one in a second terminal.

They get all products, get one product, create an order, get the order, pay for it, and try to buy product 8. Product 8 is out of stock, so the last command returns 409.

```bash
curl http://localhost:3000/api/products

curl http://localhost:3000/api/products/1

curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":1,"quantity":2}]}'

curl http://localhost:3000/api/orders/1

curl -X PATCH http://localhost:3000/api/orders/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"paid"}'

curl -i -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":8,"quantity":1}]}'
```

## How concurrent purchases work

Every order is created in one database transaction, so it is saved completely or not at all. The server locks the product rows with `SELECT ... FOR UPDATE`, so another buyer of the same product must wait, then sees the new stock and gets a 409 error if there is not enough. As a last protection, the `CHECK (stock >= 0)` constraint stops the database from ever saving a negative stock. In `server/tests/concurrency.test.ts`, 10 buyers want the last item at the same time: one gets it, and the other nine get 409.

## Good to know

- Prices are stored in cents, and the server calculates every order total.
- The cart is saved in the browser.
- Payment is simulated. No real money is charged.
- There is no login.
- Unpaid orders keep their stock until they are cancelled. A next step would be to cancel them automatically after some time.
- If the connection drops while ordering, a retry can create a second order. A next step would be a unique key for each checkout.
- The product pictures are AI-generated.
