# Tastique

Tastique is a full-stack food ordering web app with an interactive 3D menu. You can explore dishes from different cuisines, see their ingredients in animated 3D scenes, and place an order.

**Live site:** https://tastique.vercel.app

## Features

- **3D dish pages:** scroll-based animations show each dish and its ingredients
- **Menu search and filters:** search by dish, or filter by diet, cuisine and course
- **User accounts:** sign up and log in, with salted and hashed passwords
- **Cart and checkout:** saved addresses, delivery instructions and downloadable receipts
- **Coupons and pricing:** discounts, tax and delivery fees are calculated on the server
- **Payments:** cash on delivery, with optional Razorpay support for online payments
- **Reviews:** star ratings, comments, photo uploads and a report option
- **Loyalty points:** earned on every confirmed order
- **Responsive design:** works on phones and desktops, and supports reduced-motion settings

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML, CSS |
| 3D and animation | Three.js, GSAP ScrollTrigger, Lenis |
| Backend | Node.js, Express |
| Storage | JSON file |
| Payments | Razorpay (optional) |
| Build tool | Vite |

## Run Locally

   https://tastique.vercel.app


This starts the frontend and the API together, and opens the app in your browser.

### Online payments (optional)

Cash on delivery works without any setup. To enable Razorpay, set these environment variables before starting the server:

```
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

Never commit real keys to GitHub.

## Project Structure

```
Tastique/
├── server/index.js    # Express API
├── src/
│   ├── App.jsx        # Main app, dish pages, reviews and checkout
│   ├── home.jsx       # 3D home page
│   ├── Veg.jsx        # Vegetarian dishes
│   ├── Nonveg.jsx     # Non-vegetarian dishes
│   └── Aboutus.jsx    # About page
├── scripts/           # Dish photo checker
└── public/            # Static files
```

## Known Limitations

- Data is stored in a JSON file, so it is suitable for a demo but not for production.
- Some dish photos load from Wikimedia at runtime and may occasionally be slow or unavailable.

## Future Improvements

- Move data storage to MongoDB
- Add order history and live order tracking

## Credits

Dish and ingredient photos come from [Wikipedia](https://www.wikipedia.org) and [Wikimedia Commons](https://commons.wikimedia.org). Each photo belongs to its creator and is used under its own licence.

## Author

**Harshitha Racha**
GitHub: [@harshitharacha67](https://github.com/harshitharacha67)
