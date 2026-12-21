# Buttermelow — Boutique Bakery Storefront

**Buttermelow** (originally *Treats by Mimi*) is a modern, high-performance web storefront designed for a boutique dessert and celebration cake bakery. It provides an elegant, mouth-watering user experience for customers to browse treats, customize orders, and place checkout requests, alongside a secure administrative portal for the bakery owner to manage active orders, update the menu, and export sales records.

---

## Storefront

The FastAPI app renders pages from `templates/`. Start the app to preview the current site. The root-level HTML files are legacy theme examples.

- See four available bakes across different categories on the homepage.
- Search the menu by name, category or description and save favourites with the heart button. Favourites and the cart stay in the browser’s local storage.
- Use the custom cake planner to prepare a WhatsApp enquiry with the event date, servings and design. The customer sends the message in WhatsApp.
- Submit pickup or delivery requests at checkout. Customers can type their delivery address or optionally use their location to help fill it in.
- Manage the menu, orders and customer history in the owner dashboard and export archived orders to Excel.

The customer pages use locally hosted Lato and Noto Serif Display fonts. Their licences are in `static/fonts/`. The two promotional cake images are AI-generated illustrations of the bakery theme. Product photos and prices come from the catalogue.

## Tech Stack

* **Backend**: Python 3.13, [FastAPI](https://fastapi.tiangolo.com/), Jinja2 Templates, SQLite3
* **Frontend**: Vanilla HTML5, Modern CSS Grid & Flexbox, Vanilla JavaScript (zero heavy frameworks)
* **Server**: Uvicorn (ASGI development server)
* **Reporting**: Openpyxl (Excel export utility)

---

## Project Structure

```
├── app.py                     # Core FastAPI application (routes, business logic)
├── database.py                # Database connection, schemas, and initial seeding
├── auth.py                    # Secure password hashing and verification
├── notifications.py           # SMS / Email notification triggers
├── templates/                 # Jinja2 HTML templates
│   ├── base.html              # Customer base layout
│   ├── home.html              # Customer homepage
│   ├── menu.html              # Interactive menu catalog
│   ├── cart.html              # Checkout form and cart items
│   ├── contact.html           # Contact details and cake enquiries
│   ├── order_success.html     # Post-purchase landing screen
│   ├── owner_base.html        # Owner dashboard base layout
│   ├── owner_login.html       # Owner sign-in page
│   ├── owner_dashboard.html   # Active and archived order lists & stats
│   ├── owner_menu.html        # Menu catalog manager (add, edit, hide items)
│   └── owner_customers.html   # Customer database and seen-timestamps
├── static/                    # Publicly served static assets
│   ├── css/
│   │   ├── storefront.css     # Customer pages
│   │   └── app.css            # Owner workspace
│   ├── js/
│   │   ├── cart.js            # Cart, favourites and mobile navigation
│   │   ├── menu.js            # Search and category filters
│   │   └── checkout.js        # Checkout payload handler
│   ├── img/                   # Decorative textures and background sliders
│   └── products/              # Seeded item photos
├── data/                      # SQLite database files
└── requirements.txt           # Python package requirements
```

---

## Installation & Setup

From the cloned repository folder on Linux or macOS, create a virtual environment and install the application dependencies. The project targets Python 3.13.

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn app:app --reload
```

On Windows, use `py -m venv .venv` and replace `.venv/bin/python` with `.venv\Scripts\python.exe`.

Open [the local storefront](http://127.0.0.1:8000). Press Ctrl+C in the terminal to stop the server. For subsequent previews, run just the Uvicorn command.

### Tests

```bash
.venv/bin/python -m pip install pytest httpx
.venv/bin/python -m pytest -q
```

Tests use a temporary database and disable order notifications.

---

## Owner Dashboard Credentials

The administrative workspace is accessible at `/owner`.
* **URL**: `http://127.0.0.1:8000/owner`
* **Default Username**: `owner`
* Set `ADMIN_PASSWORD` and `SESSION_SECRET` before the first startup of any public instance. For an existing owner account, use `python -m scripts.set_admin_password` to change the password.

---

## ☁️ Deployment on Render

This project is configured for easy, production-ready deployment on [Render](https://render.com) using **Render Blueprints** (`render.yaml`).

### 1. Setup a Persistent Disk (Critical for SQLite)
Since SQLite stores data in a local file (`treats_by_mimi.db`), and Render containers have an ephemeral filesystem, any database changes (orders, customers, menu updates) will be lost when the web service restarts or updates.

To prevent this:
* We mount a **Persistent Volume** disk to the container.
* The `render.yaml` defines a 1 GB disk named `buttermelow-data` mounted at `/data`.
* The `DATABASE_PATH` environment variable is configured as `/data/treats_by_mimi.db`, directing the application to write data directly to the persistent disk.

### 2. Configure Environment Variables
You should set the following environment variables in the Render Dashboard or during blueprint creation:

| Variable | Description | Default / Example |
|---|---|---|
| `ADMIN_USERNAME` | Owner dashboard username | `owner` |
| `ADMIN_PASSWORD` | Owner dashboard password | *A strong, secure password* |
| `SESSION_SECRET` | Secret key for signing session cookies | *A long random string* |
| `COOKIE_SECURE` | Set to `true` to restrict session cookies to HTTPS | `true` |
| `OWNER_PHONE` | Twilio notification recipient (owner) | `+91XXXXXXXXXX` |
| `TWILIO_ACCOUNT_SID` | Twilio account identifier | *Your Twilio Account SID* |
| `TWILIO_AUTH_TOKEN` | Twilio authentication token | *Your Twilio Auth Token* |
| `TWILIO_SMS_FROM` | Twilio purchased SMS number | `+1XXXXXXXXXX` |
| `TWILIO_WHATSAPP_FROM` | Twilio WhatsApp sandbox/business number | `whatsapp:+1XXXXXXXXXX` |

### 3. Deploying via GitHub
1. Push your repository to **GitHub**.
2. Go to **Render Dashboard** -> **Blueprints** -> **New Blueprint Instance**.
3. Connect your GitHub repository.
4. Render will automatically detect `render.yaml` and provision:
   * **Web Service**: Powered by `gunicorn` with high-performance `uvicorn` worker processes.
   * **Persistent Disk (1 GB)**: Linked to the Web Service for database storage.
5. Approve the blueprint creation. Render will deploy the site and provide a public URL (e.g. `https://buttermelow.onrender.com`).

### 4. Continuous Keep-Alive Cron Job (Free Tier)
Render's free tier web services automatically spin down (suspend) after 15 minutes of inactivity. When a new visitor accesses the suspended site, it can take 50 seconds or longer to spin back up.

To keep your storefront fast and warm:
1. We have included a GitHub Actions workflow in `.github/workflows/keep_alive.yml` that pings the application's `/health` endpoint every 14 minutes.
2. In your GitHub repository settings, go to **Settings** -> **Secrets and variables** -> **Actions**.
3. Create a new Repository Secret named `RENDER_APP_URL`.
4. Set its value to your Render app URL (e.g. `https://buttermelow.onrender.com`).

Once configured, GitHub will automatically ping your application on a regular schedule, preventing it from spinning down.
